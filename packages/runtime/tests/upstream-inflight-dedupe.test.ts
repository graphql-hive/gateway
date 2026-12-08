import { setTimeout } from 'node:timers/promises';
import { getUnifiedGraphGracefully } from '@graphql-mesh/fusion-composition';
import { createSchema, createYoga } from 'graphql-yoga';
import { expect, it } from 'vitest';
import { createGatewayRuntime } from '../src/createGatewayRuntime';

/**
 * Mesh v2 `@graphql-tools/executor-http` scopes inflight HTTP dedupe by abort
 * signal so aborting one consumer cannot cancel siblings. Concurrent gateway
 * client requests therefore each hit upstream once. Within a single upstream
 * HTTP request, aliased fields still share one fetch.
 */
it('batches aliased fields into one upstream fetch', async () => {
  let fetchCount = 0;
  let resolverCount = 0;
  const schema = createSchema({
    typeDefs: /* GraphQL */ `
      type Query {
        hello: String
      }
    `,
    resolvers: {
      Query: {
        async hello() {
          resolverCount++;
          await setTimeout(20);
          return 'world';
        },
      },
    },
  });
  const yoga = createYoga({ schema, logging: false });

  await using gateway = createGatewayRuntime({
    logging: false,
    maskedErrors: false,
    supergraph: getUnifiedGraphGracefully([
      {
        name: 'upstream',
        schema,
        url: 'http://upstream/graphql',
      },
    ]),
    fetchAPI: {
      fetch(url, init) {
        fetchCount++;
        return yoga.fetch(url as string, init as RequestInit);
      },
    },
  });

  const res = await (
    await gateway.fetch('http://gateway/graphql', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        query: /* GraphQL */ `
          {
            a: hello
            b: hello
            c: hello
          }
        `,
      }),
    })
  ).json();

  expect(res).toEqual({
    data: { a: 'world', b: 'world', c: 'world' },
  });
  expect(fetchCount).toBe(1);
  expect(resolverCount).toBe(3);
});

it('does not coalesce concurrent client requests that carry distinct abort signals', async () => {
  let fetchCount = 0;
  const schema = createSchema({
    typeDefs: /* GraphQL */ `
      type Query {
        hello: String
      }
    `,
    resolvers: {
      Query: {
        async hello() {
          await setTimeout(50);
          return 'world';
        },
      },
    },
  });
  const yoga = createYoga({ schema, logging: false });

  await using gateway = createGatewayRuntime({
    logging: false,
    maskedErrors: false,
    supergraph: getUnifiedGraphGracefully([
      {
        name: 'upstream',
        schema,
        url: 'http://upstream/graphql',
      },
    ]),
    fetchAPI: {
      fetch(url, init) {
        fetchCount++;
        return yoga.fetch(url as string, init as RequestInit);
      },
    },
  });

  const results = await Promise.all(
    Array.from({ length: 3 }, async () => {
      const response = await gateway.fetch('http://gateway/graphql', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          query: /* GraphQL */ `
            query {
              hello
            }
          `,
        }),
      });
      return response.json();
    }),
  );
  for (const res of results) {
    expect(res).toEqual({
      data: { hello: 'world' },
    });
  }
  expect(fetchCount).toBe(3);
});
