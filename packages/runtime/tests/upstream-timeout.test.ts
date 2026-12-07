import { createGatewayTester } from '@graphql-hive/gateway-testing';
import { getUnifiedGraphGracefully } from '@graphql-mesh/fusion-composition';
import {
  createDisposableServer,
  usingHiveRouterRuntime,
} from '@internal/testing';
import { createSchema, createYoga } from 'graphql-yoga';
import { describe, expect, it, vi } from 'vitest';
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
  it('clears the timeout when the executor returns synchronously', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const plugin = useUpstreamTimeout(1000);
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
        expect(vi.getTimerCount()).toBe(0);
        await vi.advanceTimersByTimeAsync(2000);
        await new Promise((resolve) => setImmediate(resolve));
        expect(unhandled).not.toHaveBeenCalled();
      } finally {
        process.off('unhandledRejection', unhandled);
      }
    } finally {
      vi.useRealTimers();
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
