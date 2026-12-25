import {
  createGatewayRuntime,
  GatewayPlugin,
  useCustomFetch,
} from '@graphql-hive/gateway-runtime';
import { getUnifiedGraphGracefully } from '@graphql-mesh/fusion-composition';
import { MeshFetch } from '@graphql-mesh/types';
import { Response } from '@whatwg-node/fetch';
import { GraphQLError } from 'graphql';
import { createSchema, createYoga } from 'graphql-yoga';
import { describe, expect, it } from 'vitest';

describe('Upstream Retry', () => {
  it('respects \`maxRetries\`', async () => {
    let attempts = 0;
    let maxRetries = 2;
    const retryDelay = 100;
    const failUntil = 3;
    const upstreamSchema = createSchema({
      typeDefs: /* GraphQL */ `
        type Query {
          hello: String
        }
      `,
      resolvers: {
        Query: {
          hello: () => 'world',
        },
      },
    });
    await using upstreamServer = createYoga({
      logging: false,
      schema: upstreamSchema,
      plugins: [
        {
          onRequest({ endResponse }) {
            if (attempts <= failUntil) {
              attempts++;
              endResponse(
                Response.json(
                  {
                    errors: [new GraphQLError(`Error in attempt ${attempts}`)],
                  },
                  {
                    status: 500,
                  },
                ),
              );
              return;
            }
          },
        },
      ],
    });
    await using gateway = createGatewayRuntime({
      logging: false,
      supergraph: getUnifiedGraphGracefully([
        {
          name: 'upstream',
          schema: upstreamSchema,
          url: 'http://localhost:4001/graphql',
        },
      ]),
      plugins() {
        return [useCustomFetch(upstreamServer.fetch as MeshFetch)];
      },
      upstreamRetry: () => ({
        maxRetries,
        retryDelay,
      }),
    });
    const res = await gateway.fetch('http://localhost:4000/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: /* GraphQL */ `
          query {
            hello
          }
        `,
      }),
    });
    const resJson = await res.json();
    expect(resJson).toEqual(
      expect.objectContaining({
        errors: [
          {
            message: 'Error in attempt 3',
            extensions: {
              code: 'DOWNSTREAM_SERVICE_ERROR',
              serviceName: 'upstream',
            },
            path: ['hello'],
          },
        ],
      }),
    );
    attempts = 0;
    maxRetries = 10;
    const res2 = await gateway.fetch('http://localhost:4000/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: /* GraphQL */ `
          query {
            hello
          }
        `,
      }),
    });
    const resJson2 = await res2.json();
    expect(resJson2).toEqual({
      data: {
        hello: 'world',
      },
    });
  });
  it('respects \`Retry-After\` header', async () => {
    let diffBetweenRetries: number | undefined;
    let lastAttempt: number | undefined;
    const upstreamSchema = createSchema({
      typeDefs: /* GraphQL */ `
        type Query {
          hello: String
        }
      `,
      resolvers: {
        Query: {
          hello: () => 'world',
        },
      },
    });
    await using gateway = createGatewayRuntime({
      logging: false,
      supergraph: getUnifiedGraphGracefully([
        {
          name: 'upstream',
          schema: upstreamSchema,
          url: 'http://localhost:4001/graphql',
        },
      ]),
      plugins() {
        return [
          useCustomFetch(() => {
            if (lastAttempt) {
              diffBetweenRetries = Date.now() - lastAttempt;
            }
            lastAttempt = Date.now();
            return Response.json(
              {
                errors: [new GraphQLError(`Rate limited`)],
              },
              {
                status: 429,
                headers: {
                  'Retry-After': '1',
                },
              },
            );
          }),
        ];
      },
      upstreamRetry: () => ({
        maxRetries: 1,
        // To make sure it is more than retry-after
        retryDelay: 10_000,
      }),
    });
    const res = await gateway.fetch('http://localhost:4000/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: /* GraphQL */ `
          query {
            hello
          }
        `,
      }),
    });
    const resJson = await res.json();
    expect(resJson).toEqual(
      expect.objectContaining({
        errors: [
          {
            message: 'Rate limited',
            extensions: {
              code: 'DOWNSTREAM_SERVICE_ERROR',
              serviceName: 'upstream',
            },
            path: ['hello'],
          },
        ],
      }),
    );
    expect(diffBetweenRetries).toBeDefined();
    expect(Math.floor(diffBetweenRetries! / 1000)).toBeGreaterThanOrEqual(1);
  });
  it('does not wait after the last try', async () => {
    let attempts = 0;
    await using gateway = createGatewayRuntime({
      logging: false,
      supergraph: getUnifiedGraphGracefully([
        {
          name: 'upstream',
          schema: createSchema({
            typeDefs: /* GraphQL */ `
              type Query {
                hello: String
              }
            `,
          }),
          url: 'http://localhost:4001/graphql',
        },
      ]),
      plugins() {
        return [
          useCustomFetch(() => {
            attempts++;
            return Response.json(
              { errors: [{ message: `Error in attempt ${attempts}` }] },
              {
                status: 503,
                // only the last try asks for a long wait
                headers: attempts === 2 ? { 'Retry-After': '60' } : undefined,
              },
            );
          }),
        ];
      },
      upstreamRetry: { maxRetries: 1, retryDelay: 10 },
    });
    const start = Date.now();
    const res = await gateway.fetch('http://localhost:4000/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: '{ hello }' }),
    });
    await expect(res.json()).resolves.toMatchObject({
      errors: [{ message: 'Error in attempt 2' }],
    });
    expect(attempts).toBe(2);
    expect(Date.now() - start).toBeLessThan(5_000);
  });
  it.each(['subgraph call', 'retry delay'])(
    'stops retrying when the client cancels during the %s',
    async (cancelDuring) => {
      let attempts = 0;
      const client = new AbortController();
      const released = Promise.withResolvers<void>();
      await using gateway = createGatewayRuntime({
        logging: false,
        supergraph: getUnifiedGraphGracefully([
          {
            name: 'upstream',
            schema: createSchema({
              typeDefs: /* GraphQL */ `
                type Query {
                  hello: String
                }
              `,
            }),
            url: 'http://localhost:4001/graphql',
          },
        ]),
        plugins() {
          return [
            useCustomFetch((_url, options) => {
              attempts++;
              setTimeout(() => client.abort(), 100);
              if (cancelDuring === 'retry delay') {
                return Response.json(
                  { errors: [{ message: 'Unavailable' }] },
                  { status: 503 },
                );
              }
              return new Promise<never>((_resolve, reject) => {
                options?.signal?.addEventListener('abort', () =>
                  reject(options.signal?.reason),
                );
              });
            }),
            {
              // wraps the retrying executor, so it settles once all the retries are over
              onSubgraphExecute({ executor, setExecutor }) {
                setExecutor(async (executionRequest) => {
                  try {
                    return await executor(executionRequest);
                  } finally {
                    released.resolve();
                  }
                });
              },
            } satisfies GatewayPlugin,
          ];
        },
        upstreamRetry: { maxRetries: 2, retryDelay: 60_000 },
      });
      const start = Date.now();
      await Promise.allSettled([
        gateway.fetch('http://localhost:4000/graphql', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ query: '{ hello }' }),
          signal: client.signal,
        }),
        released.promise,
      ]);
      expect(attempts).toBe(1);
      expect(Date.now() - start).toBeLessThan(5_000);
    },
  );
});
