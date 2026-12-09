import { setTimeout } from 'timers/promises';
import { Logger } from '@graphql-hive/logger';
import { getUnifiedGraphGracefully } from '@graphql-mesh/fusion-composition';
import connectTransport from '@graphql-mesh/transport-connect';
import { KeyValueCache } from '@graphql-mesh/types';
import { printSchemaWithDirectives } from '@graphql-tools/utils';
import { fakeRejectPromise, isDebug } from '@internal/testing';
import { loadOpenAPISubgraph } from '@omnigraph/openapi';
import { DisposableSymbols } from '@whatwg-node/disposablestack';
import { fakePromise } from '@whatwg-node/promise-helpers';
import { createRouter, Response, Type } from 'fets';
import {
  buildSchema,
  GraphQLSchema,
  introspectionFromSchema,
  printSchema,
} from 'graphql';
import { createSchema, createYoga } from 'graphql-yoga';
import { describe, expect, it, vi } from 'vitest';
import { createGatewayRuntime } from '../src/createGatewayRuntime';
import { useCustomFetch } from '../src/plugins/useCustomFetch';
import type { GatewayPlugin } from '../src/types';

describe('Gateway Runtime', () => {
  let upstreamIsDownForNextRequest = false;

  function createSupergraphRuntime() {
    return createGatewayRuntime({
      logging: isDebug(),
      supergraph: () => {
        if (upstreamIsDownForNextRequest) {
          upstreamIsDownForNextRequest = false;
          throw new Error('Upstream is down');
        }
        return getUnifiedGraphGracefully([
          {
            name: 'upstream',
            schema: createUpstreamSchema(),
            url: 'http://localhost:4000/graphql',
          },
        ]);
      },
      plugins: () => [
        useCustomFetch(
          // @ts-expect-error TODO: MeshFetch is not compatible with @whatwg-node/server fetch
          upstreamFetch,
        ),
      ],
    });
  }
  function createUpstreamSchema() {
    return createSchema({
      typeDefs: /* GraphQL */ `
        type Query {
          foo: String
          headers: [[String!]!]!
        }
      `,
      resolvers: {
        Query: {
          foo: () => 'bar',
          headers: (_parent, _args, context) => {
            const headersArray: [string, string][] = [];
            context.request.headers.forEach((value, key) => {
              headersArray.push([key, value]);
            });
            return headersArray;
          },
        },
      },
    });
  }
  const upstreamAPI = createYoga({
    schema: createUpstreamSchema(),
    logging: isDebug(),
  });
  const upstreamFetch = function (url: string, init: RequestInit) {
    if (upstreamIsDownForNextRequest) {
      upstreamIsDownForNextRequest = false;
      return Response.error();
    }
    return upstreamAPI.fetch(url, init);
  };
  const serveRuntimes = {
    proxyAPI: createGatewayRuntime({
      logging: isDebug(),
      proxy: {
        endpoint: 'http://localhost:4000/graphql',
      },
      plugins: () => [
        useCustomFetch(
          // @ts-expect-error TODO: MeshFetch is not compatible with @whatwg-node/server fetch
          upstreamFetch,
        ),
      ],
    }),
    supergraphAPI: createSupergraphRuntime(),
  };
  describe('Endpoints', () => {
    Object.entries(serveRuntimes).forEach(([name, gateway]) => {
      describe(name, () => {
        describe('health check', () => {
          it('succeed even if the upstream API is down', async () => {
            const res = await gateway.fetch(
              'http://localhost:4000/healthcheck',
            );
            expect(res.status).toBe(200);
          });
          it('succeed if the upstream API is up', async () => {
            const res = await gateway.fetch(
              'http://localhost:4000/healthcheck',
            );
            expect(res.status).toBe(200);
          });
        });
        describe('readiness check', () => {
          it('fail if the upstream API is not ready', async () => {
            upstreamIsDownForNextRequest = true;
            const res = await gateway.fetch('http://localhost:4000/readiness');
            expect(res.status).toBe(503);
          });
          it('succeed if the upstream API is ready', async () => {
            const res = await gateway.fetch('http://localhost:4000/readiness');
            expect(res.status).toBe(200);
          });
        });
        describe('GraphiQL', () => {
          it('has correct GraphiQL title', async () => {
            const res = await gateway.fetch('http://localhost:4000/graphql', {
              headers: {
                accept: 'text/html',
              },
            });
            const text = await res.text();
            expect(text).toContain('<title>Hive Gateway</title>');
          });
        });
      });
    });
  });
  it('skips validation when disabled', async () => {
    const schema = buildSchema(
      /* GraphQL */ `
        type Query {
          foo: String
        }
      `,
      { noLocation: true },
    );
    const fetchFn = (async (_url: string, options: RequestInit) => {
      // Return a schema
      if (typeof options.body === 'string') {
        if (options.body?.includes('__schema')) {
          return Response.json({
            data: introspectionFromSchema(schema),
          });
        }
        // But respect the invalid query
        if (options.body?.includes('bar')) {
          return Response.json({ data: { bar: 'baz' } });
        }
      }
      return Response.error();
    }) as typeof fetch;
    let mockValidateFn;
    let fetchedSchema: GraphQLSchema;
    const mockPlugin: GatewayPlugin = {
      onSchemaChange({ schema }) {
        fetchedSchema = schema;
      },
      onValidate({ validateFn, setValidationFn }) {
        mockValidateFn = vi.fn(validateFn);
        setValidationFn(mockValidateFn);
      },
    };
    await using gateway = createGatewayRuntime({
      skipValidation: true,
      proxy: {
        endpoint: 'http://localhost:4000/graphql',
      },
      plugins: () => [useCustomFetch(fetchFn), mockPlugin],
      logging: isDebug(),
    });
    const res = await gateway.fetch('http://localhost:4000/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: /* GraphQL */ `
          query {
            bar
          }
        `,
      }),
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual({
      data: {
        bar: 'baz',
      },
    });
    expect(mockValidateFn).toHaveBeenCalledTimes(0);
    expect(printSchema(fetchedSchema!)).toBe(printSchema(schema));
  });
  it('should invoke onSchemaChange hooks as soon as schema changes', async () => {
    let onSchemaChangeCalls = 0;

    await new Promise<void>((done, reject) => {
      const serve = createGatewayRuntime({
        logging: isDebug(),
        pollingInterval: 500,
        supergraph() {
          if (onSchemaChangeCalls > 0) {
            // change schema after onSchemaChange was invoked
            return /* GraphQL */ `
              type Query {
                hello: Int!
              }
            `;
          }

          return /* GraphQL */ `
            type Query {
              world: String!
            }
          `;
        },
        plugins: () => [
          {
            onSchemaChange() {
              onSchemaChangeCalls++;
              if (onSchemaChangeCalls === 2) {
                // schema changed for the second time
                done();
                void serve[DisposableSymbols.asyncDispose]();
              }
            },
          },
        ],
      });

      // trigger mesh
      Promise.resolve(
        serve.fetch('http://mesh/graphql?query={__typename}'),
      ).catch(reject);

      globalThis.setTimeout(() => {
        // trigger mesh again after polling interval so the new SDL is loaded
        Promise.resolve(
          serve.fetch('http://mesh/graphql?query={__typename}'),
        ).catch(reject);
      }, 1000);
    });
  });
  it('should not invoke onSchemaChange hooks when schema does not change', async () => {
    let onSchemaChangeCalls = 0;
    let supergraphFetcherCalls = 0;

    await using gwRuntime = createGatewayRuntime({
      logging: isDebug(),
      pollingInterval: 500,
      supergraph() {
        supergraphFetcherCalls++;
        return /* GraphQL */ `
          type Query {
            world: String!
          }
        `;
      },
      plugins: () => [
        {
          onSchemaChange() {
            onSchemaChangeCalls++;
          },
        },
      ],
    });

    async function triggerGw() {
      const res = await gwRuntime.fetch(
        'http://gateway/graphql?query={__typename}',
      );
      expect(res.ok).toBeTruthy();
      expect(await res.json()).toMatchObject({
        data: {
          __typename: 'Query',
        },
      });
    }
    // trigger gw
    await triggerGw();
    expect(onSchemaChangeCalls).toBe(1);
    expect(supergraphFetcherCalls).toBe(1);

    await setTimeout(2000); // wait for 2 seconds to make sure onSchemaChange is not triggered by any polling

    await triggerGw();
    expect(onSchemaChangeCalls).toBe(1);
    expect(supergraphFetcherCalls).toBe(2);
  });

  describe('Cache', () => {
    function createCache(cachedSupergraph?: string) {
      const store = new Map<string, unknown>();
      if (cachedSupergraph != null) {
        store.set('hive-gateway:supergraph', cachedSupergraph);
      }
      return {
        get: vi.fn((key: string) => {
          return fakePromise(store.get(key));
        }),
        set: vi.fn((key: string, value: unknown, _options?: unknown) => {
          store.set(key, value);
          return fakePromise();
        }),
        delete() {
          return fakeRejectPromise('noop');
        },
        getKeysByPrefix() {
          return fakeRejectPromise('noop');
        },
      } satisfies KeyValueCache;
    }

    it('should lookup cache, set supergraph and use default ttl', async () => {
      const cache = createCache();
      await using gw = createGatewayRuntime({
        logging: isDebug(),
        cache,
        supergraph: () =>
          getUnifiedGraphGracefully([
            {
              name: 'upstream',
              schema: createUpstreamSchema(),
              url: 'http://localhost:4000/graphql',
            },
          ]),
        plugins: () => [
          useCustomFetch(
            // @ts-expect-error TODO: MeshFetch is not compatible with @whatwg-node/server fetch
            upstreamFetch,
          ),
        ],
      });

      const res = await gw.fetch('http://localhost:4000/readiness');
      expect(res.ok).toBeTruthy();

      const supergraphCacheKey = 'hive-gateway:supergraph';
      expect(cache.get).toHaveBeenCalledWith(supergraphCacheKey);
      expect(cache.set.mock.lastCall?.[0]).toBe(supergraphCacheKey);
      expect(cache.set.mock.lastCall?.[1]).toContain(
        'type Query @join__type(graph: UPSTREAM)',
      );
      expect(cache.set.mock.lastCall?.[2]).toEqual({
        ttl: 60, // default ttl is 60s
      });
    });

    it('should set supergraph with polling interval as ttl converted to seconds', async () => {
      const cache = createCache();
      await using gw = createGatewayRuntime({
        logging: isDebug(),
        cache,
        pollingInterval: 10_000,
        supergraph: () =>
          getUnifiedGraphGracefully([
            {
              name: 'upstream',
              schema: createUpstreamSchema(),
              url: 'http://localhost:4000/graphql',
            },
          ]),
        plugins: () => [
          useCustomFetch(
            // @ts-expect-error TODO: MeshFetch is not compatible with @whatwg-node/server fetch
            upstreamFetch,
          ),
        ],
      });

      const res = await gw.fetch('http://localhost:4000/readiness');
      expect(res.ok).toBeTruthy();

      expect(cache.set.mock.lastCall?.[2]).toEqual({
        ttl: 10, // 10_000ms is 10s
      });
    });

    it('should use supergraph from cache', async () => {
      const cache = createCache(
        getUnifiedGraphGracefully([
          {
            name: 'upstream',
            schema: createUpstreamSchema(),
            url: 'http://localhost:4000/graphql',
          },
        ]),
      );

      await using gw = createGatewayRuntime({
        logging: isDebug(),
        maskedErrors: false,
        cache,
        supergraph: () => {
          throw new Error('Not using cache!');
        },
        plugins: () => [
          useCustomFetch(
            // @ts-expect-error TODO: MeshFetch is not compatible with @whatwg-node/server fetch
            upstreamFetch,
          ),
        ],
      });

      const res = await gw.fetch('http://localhost:4000/graphql?query={foo}');
      await expect(res.text()).resolves.toMatchInlineSnapshot(
        `"{"data":{"foo":"bar"}}"`,
      );
    });
  });

  it('calls subgraph fetcher correctly', async () => {
    const openapiRouter = createRouter().route({
      path: '/greetings',
      method: 'GET',
      schemas: {
        responses: {
          200: Type.Object({
            message: Type.String(),
          }),
        },
      },
      handler: () => Response.json({ message: 'Hello, world!' }),
    });
    let subgraphCallCnt = 0;
    const subgraphDeferred = Promise.withResolvers<GraphQLSchema>();
    await using subgraphRuntime = createGatewayRuntime({
      logging: false,
      subgraph() {
        subgraphCallCnt++;
        return subgraphDeferred.promise;
      },
      transports: {
        connect: connectTransport,
      },
      plugins() {
        return [useCustomFetch(openapiRouter.fetch)];
      },
    });
    const dummyLogger = {
      log: vi.fn(),
      error: vi.fn(),
      warn: vi.fn(),
      info: vi.fn(),
      debug: vi.fn(),
      child: vi.fn(() => dummyLogger),
    } as unknown as Logger;
    const { schema$ } = loadOpenAPISubgraph('my-subgraph', {
      source: 'http://localhost:4001/openapi.json',
      endpoint: 'http://localhost:4001',
      fetch: openapiRouter.fetch,
    })({ fetch: openapiRouter.fetch, cwd: process.cwd(), log: dummyLogger });
    const subgraphSchema = await schema$;
    // Capture before serveSubgraph/buildSubgraphSchema mutates the typeMap
    // (Federation `_Any` / `_Entity` / `_Service`) in place.
    const expectedServiceSdl = printSchemaWithDirectives(subgraphSchema);

    const resp1$ = subgraphRuntime.fetch('http://localhost:4000/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: /* GraphQL */ `
          query {
            _service {
              sdl
            }
          }
        `,
      }),
    });
    const resp2$ = subgraphRuntime.fetch('http://localhost:4000/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: /* GraphQL */ `
          query {
            greetings {
              message
            }
          }
        `,
      }),
    });
    subgraphDeferred.resolve(subgraphSchema);
    const [resp1, resp2] = await Promise.all([resp1$, resp2$]);
    expect(await resp1.json()).toEqual({
      data: {
        _service: {
          sdl: expectedServiceSdl,
        },
      },
    });
    expect(resp1.ok).toBeTruthy();
    expect(await resp2.json()).toEqual({
      data: {
        greetings: {
          message: 'Hello, world!',
        },
      },
    });
    expect(resp2.ok).toBeTruthy();
    expect(subgraphCallCnt).toBe(1);
  });

  it('proxy mode respects transportEntries in the config', async () => {
    const proxyWithCustomHeaders = createGatewayRuntime({
      logging: isDebug(),
      proxy: {
        endpoint: 'http://localhost:4000/graphql',
      },
      transportEntries: {
        '*.http': {
          headers: [['x-custom-header', 'my-custom-value']],
        },
      },
      plugins: () => [
        useCustomFetch(
          // @ts-expect-error TODO: MeshFetch is not compatible with @whatwg-node/server fetch
          upstreamFetch,
        ),
      ],
    });
    const res = await proxyWithCustomHeaders.fetch(
      'http://localhost:4000/graphql',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: /* GraphQL */ `
            query {
              headers
            }
          `,
        }),
      },
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual({
      data: {
        headers: expect.arrayContaining([
          expect.arrayContaining(['x-custom-header', 'my-custom-value']),
        ]),
      },
    });
  });
  describe('inboundInflightRequestDeduplication', () => {
    it('deduplicates identical concurrent requests when enabled', async () => {
      let pingCnt = 0;
      const pingDeferred = Promise.withResolvers();
      const upstream = createYoga({
        schema: createSchema({
          typeDefs: /* GraphQL */ `
            type Query {
              ping: String
            }
          `,
          resolvers: {
            Query: {
              ping: async () => {
                pingCnt++;
                return pingDeferred.promise;
              },
            },
          },
        }),
        logging: false,
      });

      await using gw = createGatewayRuntime({
        logging: isDebug(),
        inboundInflightRequestDeduplication: true,
        proxy: {
          endpoint: 'http://upstream/graphql',
        },
        plugins: () => [
          useCustomFetch(
            // @ts-expect-error TODO: MeshFetch is not compatible with @whatwg-node/server fetch
            upstream.fetch,
          ),
        ],
      });

      // Start two identical requests before the upstream resolves
      const req1 = gw.fetch('http://localhost/graphql', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query: '{ ping }' }),
      });
      const req2 = gw.fetch('http://localhost/graphql', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query: '{ ping }' }),
      });

      await fakePromise(undefined); // yield to let both requests reach the execute phase
      pingDeferred.resolve('pong');

      const [res1, res2] = await Promise.all([req1, req2]);
      const [json1, json2] = await Promise.all([res1.json(), res2.json()]);

      expect(json1).toMatchObject({ data: { ping: 'pong' } });
      expect(json2).toMatchObject({ data: { ping: 'pong' } });
      // With deduplication enabled, the upstream should only be called once
      expect(pingCnt).toBe(1);
    });

    it('passes shouldIncludeHeader option through to the plugin', async () => {
      let pingCnt = 0;
      const pingDeferred = Promise.withResolvers();
      const upstream = createYoga({
        schema: createSchema({
          typeDefs: /* GraphQL */ `
            type Query {
              ping: String
            }
          `,
          resolvers: {
            Query: {
              ping: async () => {
                pingCnt++;
                return pingDeferred.promise;
              },
            },
          },
        }),
        logging: false,
      });

      await using gw = createGatewayRuntime({
        logging: isDebug(),
        inboundInflightRequestDeduplication: {
          // Ignore the authorization header so requests differing only in auth are still deduplicated
          shouldIncludeHeader: (name) => name !== 'authorization',
        },
        proxy: {
          endpoint: 'http://upstream/graphql',
        },
        plugins: () => [
          useCustomFetch(
            // @ts-expect-error TODO: MeshFetch is not compatible with @whatwg-node/server fetch
            upstream.fetch,
          ),
        ],
      });

      // Two requests with different authorization headers
      const req1 = gw.fetch('http://localhost/graphql', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: 'Bearer token1',
        },
        body: JSON.stringify({ query: '{ ping }' }),
      });
      const req2 = gw.fetch('http://localhost/graphql', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: 'Bearer token2',
        },
        body: JSON.stringify({ query: '{ ping }' }),
      });

      await fakePromise(undefined);
      pingDeferred.resolve('pong');

      const [res1, res2] = await Promise.all([req1, req2]);
      const [json1, json2] = await Promise.all([res1.json(), res2.json()]);

      expect(json1).toMatchObject({ data: { ping: 'pong' } });
      expect(json2).toMatchObject({ data: { ping: 'pong' } });
      // Authorization header is excluded from the dedupe key, so only one upstream call
      expect(pingCnt).toBe(1);
    });
  });

  it('defer/stream flag does not trigger onSchemaChange', async () => {
    let onSchemaChangeCalls = 0;
    let schemaFetcherCalls = 0;
    await using gwRuntime = createGatewayRuntime({
      logging: isDebug(),
      deferStream: true,
      supergraph() {
        schemaFetcherCalls++;
        return /* GraphQL */ `
          type Query {
            world: String!
          }
        `;
      },
      plugins: () => [
        {
          onSchemaChange() {
            onSchemaChangeCalls++;
          },
        },
      ],
    });

    async function triggerGw() {
      const res = await gwRuntime.fetch(
        'http://gateway/graphql?query={__typename}',
      );
      expect(res.ok).toBeTruthy();
      expect(await res.json()).toMatchObject({
        data: {
          __typename: 'Query',
        },
      });
    }
    // trigger gw
    await triggerGw();
    expect(onSchemaChangeCalls).toBe(2);
    expect(schemaFetcherCalls).toBe(1);

    await setTimeout(2000); // wait for 2 seconds to make sure onSchemaChange is not triggered by any polling

    await triggerGw();
    expect(onSchemaChangeCalls).toBe(2);
    expect(schemaFetcherCalls).toBe(1);
  });
});
