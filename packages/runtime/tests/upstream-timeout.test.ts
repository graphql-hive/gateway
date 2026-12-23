import { createGatewayTester } from '@graphql-hive/gateway-testing';
import { getUnifiedGraphGracefully } from '@graphql-mesh/fusion-composition';
import {
  createDisposableServer,
  usingHiveRouterRuntime,
} from '@internal/testing';
import { createServerAdapter, Response } from '@whatwg-node/server';
import { createSchema, createYoga } from 'graphql-yoga';
import { describe, expect, it, vi } from 'vitest';
import { createGatewayRuntime } from '../src/createGatewayRuntime';
import { useUpstreamTimeout } from '../src/plugins/useUpstreamTimeout';

describe('Upstream Timeout', () => {
  it('times out based on factory function', async () => {
    const greetingsDeferred = Promise.withResolvers();
    await using gateway = createGatewayTester({
      subgraphs: [
        {
          name: 'upstream',
          schema: {
            typeDefs: /* GraphQL */ `
              type Query {
                hello: String
              }
            `,
            resolvers: {
              Query: {
                hello: () => greetingsDeferred.promise,
              },
            },
          },
        },
      ],
      upstreamTimeout({ subgraphName }) {
        if (subgraphName === 'upstream') {
          return 1000;
        }
        throw new Error('Unexpected subgraph');
      },
    });
    await expect(
      gateway.execute({
        query: /* GraphQL */ `
          query {
            hello
          }
        `,
      }),
    ).resolves.toEqual(
      expect.objectContaining({
        errors: [
          expect.objectContaining({
            message: expect.stringMatching(
              /(The operation was aborted due to timeout|The operation timed out.)/,
            ),
            ...(usingHiveRouterRuntime()
              ? {
                  // TODO: path is missing in Hive Router
                }
              : {
                  path: ['hello'],
                }),
          }),
        ],
      }),
    );
    greetingsDeferred.resolve('Hello, World!');
  });
  it.each([
    { sendHeaders: false, maskedErrors: true },
    { sendHeaders: true, maskedErrors: true },
    { sendHeaders: true, maskedErrors: false },
  ])(
    'masks timeout errors (upstream sent headers: $sendHeaders, masked errors: $maskedErrors)',
    async ({ sendHeaders, maskedErrors }) => {
      let upstreamBody: string | undefined;
      let upstreamHeader: string | null | undefined;
      await using adapter = createServerAdapter(async (request) => {
        upstreamBody = await request.text();
        if (!sendHeaders) {
          return new Promise<Response>(() => {});
        }
        return new Response(
          new ReadableStream({
            start(controller) {
              controller.enqueue(new TextEncoder().encode('{'));
            },
          }),
          {
            headers: {
              'content-type': 'application/json',
              'x-test-header': 'test-value',
            },
          },
        );
      });
      await using upstream = await createDisposableServer(adapter);
      await using gateway = createGatewayRuntime({
        proxy: { endpoint: `${upstream.url}/graphql?key=test-value-123` },
        schema: createSchema({ typeDefs: 'type Query { hello: String }' }),
        logging: false,
        maskedErrors,
        upstreamTimeout: 1000,
        plugins: () => [
          {
            onFetch() {
              return ({ response }) => {
                upstreamHeader = response.headers.get('x-test-header');
              };
            },
          },
        ],
      });
      const response = await gateway.fetch('http://gateway/graphql', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query: 'query TestOperation { hello }' }),
      });
      expect(upstreamBody).toContain('TestOperation');
      expect(upstreamHeader).toBe(sendHeaders ? 'test-value' : undefined);
      expect(response.status).toBe(504);
      const result = await response.json();
      if (maskedErrors) {
        expect(result).toEqual({
          errors: [
            {
              message: 'Unexpected error.',
              extensions: { code: 'GATEWAY_TIMEOUT' },
            },
          ],
        });
      } else {
        expect(result).toMatchObject({
          errors: [
            {
              message: 'The operation was aborted due to timeout',
              extensions: {
                code: 'GATEWAY_TIMEOUT',
                request: {
                  url: `${upstream.url}/graphql?key=test-value-123`,
                },
                response: {
                  headers: { 'x-test-header': 'test-value' },
                },
              },
            },
          ],
        });
      }
    },
  );

  it('keeps the timeout code when masking subgraph errors with a custom message', async () => {
    await using gateway = createGatewayTester({
      subgraphs: [
        {
          name: 'upstream',
          schema: {
            typeDefs: /* GraphQL */ `
              type Query {
                hello: String
              }
            `,
            resolvers: {
              Query: {
                hello: () => new Promise(() => {}),
              },
            },
          },
        },
      ],
      maskedErrors: { errorMessage: 'Something went wrong.' },
      upstreamTimeout: 100,
    });
    const response = await gateway.fetch('http://gateway/graphql', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: '{ hello }' }),
    });
    expect(response.status).toBe(504);
    await expect(response.json()).resolves.toEqual({
      data: { hello: null },
      errors: [
        {
          message: 'Something went wrong.',
          locations: [{ line: 1, column: 3 }],
          path: ['hello'],
          extensions: { code: 'GATEWAY_TIMEOUT' },
        },
      ],
    });
  });

  it('settles the timeout when the executor returns synchronously', async () => {
    const plugin = useUpstreamTimeout(10);
    let timeoutExecutor: ((req: any) => any) | undefined;
    plugin.onSubgraphExecute!({
      subgraphName: 'upstream',
      executionRequest: { document: {} as any },
      // like executor-http answering a request whose signal is already aborted
      executor: () => ({ errors: [{ message: 'aborted' }] }),
      setExecutor(executor: (req: any) => any) {
        timeoutExecutor = executor;
      },
    } as any);
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    try {
      expect(timeoutExecutor!({ document: {} })).toEqual({
        errors: [{ message: 'aborted' }],
      });
      // past the timeout, so a timer left running would have fired
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(unhandled).not.toHaveBeenCalled();
    } finally {
      process.off('unhandledRejection', unhandled);
    }
  });
  it('issue #303 - does not leak when it does not time out', async () => {
    const upstreamSchema = createSchema({
      typeDefs: /* GraphQL */ `
        type Query {
          hello: String
        }
      `,
      resolvers: {
        Query: {
          hello: () => 'Hello, World!',
        },
      },
    });
    await using upstreamYoga = createYoga({
      logging: false,
      schema: upstreamSchema,
    });
    await using upstreamHttpServer = await createDisposableServer(upstreamYoga);
    await using gateway = createGatewayTester({
      supergraph: getUnifiedGraphGracefully([
        {
          name: 'upstream',
          schema: upstreamSchema,
          url: `${upstreamHttpServer.url}/graphql`,
        },
      ]),
      upstreamTimeout: 10_000,
    });
    await expect(
      gateway.execute({
        query: /* GraphQL */ `
          query {
            hello
          }
        `,
      }),
    ).resolves.toEqual({
      data: {
        hello: 'Hello, World!',
      },
    });
  });
});
