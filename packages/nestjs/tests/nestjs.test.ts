import { buildSubgraphSchema } from '@apollo/subgraph';
import { createInlineSigningKeyProvider } from '@graphql-mesh/plugin-jwt-auth';
import {
  composeLocalSchemasWithApollo,
  createDisposableServer,
  getAvailablePort,
} from '@internal/testing';
import {
  GqlModuleOptions,
  GraphQLModule,
  GraphQLSchemaHost,
} from '@nestjs/graphql';
import { NodeAdapter, NodeRequest, NodeResponse } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import {
  AsyncDisposableStack,
  DisposableSymbols,
} from '@whatwg-node/disposablestack';
import { fetch } from '@whatwg-node/fetch';
import { parse, printSchema, stripIgnoredCharacters } from 'graphql';
import { createClient } from 'graphql-ws';
import { createYoga } from 'graphql-yoga';
import jwt from 'jsonwebtoken';
import { describe, expect, it, vi } from 'vitest';
import { HiveGatewayDriver, HiveGatewayDriverConfig } from '../src';

const schemaSDL = /* GraphQL */ `
  type Query {
    hello: String!
  }

  type Subscription {
    countdown(from: Int!): Int!
  }
`;

async function createNestApp(
  opts: Omit<HiveGatewayDriverConfig, 'supergraph'> &
    Omit<GqlModuleOptions, 'driver'> = {},
  httpAdapter?: NodeAdapter,
) {
  const disposableStack = new AsyncDisposableStack();
  const hello = vi.fn(() => 'world');
  const upstreamSchema = buildSubgraphSchema([
    {
      typeDefs: parse(schemaSDL),
      resolvers: {
        Query: {
          hello,
        },
        Subscription: {
          countdown: {
            async *subscribe(_: unknown, { from }: { from: number }) {
              for (let i = from; i >= 0; i--) {
                yield { countdown: i };
              }
            },
          },
        },
      },
    },
  ]);
  const upstreamYoga = createYoga({ logging: false, schema: upstreamSchema });
  disposableStack.use(upstreamYoga);
  const upstreamServer = await createDisposableServer(upstreamYoga);
  disposableStack.use(upstreamServer);
  const supergraph = await composeLocalSchemasWithApollo([
    {
      name: 'upstream',
      schema: upstreamSchema,
      url: `${upstreamServer.url}/graphql`,
    },
  ]);

  const moduleRef = await Test.createTestingModule({
    imports: [
      GraphQLModule.forRoot<HiveGatewayDriverConfig>({
        driver: HiveGatewayDriver,
        supergraph,
        ...opts,
      }),
    ],
  }).compile();
  const app = httpAdapter
    ? moduleRef.createNestApplication(httpAdapter)
    : moduleRef.createNestApplication();
  disposableStack.defer(() => app.close());

  const port = await getAvailablePort();
  // app.init(); // app.listen() will call init
  await app.listen(port);

  return {
    app,
    port,
    hello,
    [DisposableSymbols.asyncDispose]() {
      return disposableStack.disposeAsync();
    },
  };
}

async function sendQuery(port: number, query: string) {
  const res = await fetch(`http://localhost:${port}/graphql`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query }),
  });
  return res.json();
}

async function runQuery(port: number) {
  expect(await sendQuery(port, '{ hello }')).toEqual({
    data: {
      hello: 'world',
    },
  });
}

describe('NestJS', () => {
  it('should execute queries and have the correct schema', async () => {
    await using nestApp = await createNestApp();
    await runQuery(nestApp.port);
    const { schema } = nestApp.app.get(GraphQLSchemaHost);
    expect(stripIgnoredCharacters(printSchema(schema))).toBe(
      stripIgnoredCharacters(schemaSDL),
    );
  });

  it('should run transform schema only once', async () => {
    const transformFn = vi.fn((schema) => schema);
    await using nestApp = await createNestApp({
      transformSchema: transformFn,
    });
    await runQuery(nestApp.port);
    expect(transformFn).toHaveBeenCalledTimes(1);
  });

  it('should sort schema only once', async () => {
    const schemaChangeFn = vi.fn();
    await using nestApp = await createNestApp({
      sortSchema: true,
      plugins: () => [
        {
          onSchemaChange: schemaChangeFn,
        },
      ],
    });
    await runQuery(nestApp.port);
    expect(schemaChangeFn).toHaveBeenCalledTimes(2); // 1st time for the lazy Hive Gateway schema, 2nd time for the sorted  schema
  });

  it.each(['alone', 'with user plugins', 'with context'] as const)(
    'applies builtin plugins from config %s',
    async (mode) => {
      const onContextBuilding = vi.fn();
      const context = vi.fn(() => ({}));
      await using nestApp = await createNestApp({
        maxTokens: 5,
        ...(mode === 'with user plugins' && {
          plugins: () => [{ onContextBuilding }],
        }),
        ...(mode === 'with context' && { context }),
      });

      await expect(
        sendQuery(nestApp.port, '{ alias: hello hello }'),
      ).resolves.toMatchObject({
        errors: [{ message: 'Syntax Error: Token limit of 5 exceeded.' }],
      });
      expect(nestApp.hello).not.toHaveBeenCalled();
      await runQuery(nestApp.port);
      expect(nestApp.hello).toHaveBeenCalledTimes(1);
      if (mode === 'with user plugins') {
        expect(onContextBuilding).toHaveBeenCalledTimes(1);
      }
      if (mode === 'with context') {
        expect(context).toHaveBeenCalledTimes(1);
      }
    },
  );

  it('applies jwt from config', async () => {
    const secret = 'topsecret';
    await using nestApp = await createNestApp({
      jwt: {
        signingKeyProviders: [createInlineSigningKeyProvider(secret)],
        reject: { missingToken: true },
      },
    });
    const query = (headers: Record<string, string> = {}) =>
      fetch(`http://localhost:${nestApp.port}/graphql`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...headers },
        body: JSON.stringify({ query: '{ hello }' }),
      });

    const unauthed = await query();
    expect(unauthed.status).toBe(401);
    await expect(unauthed.json()).resolves.toMatchObject({
      errors: [{ message: 'Unauthenticated' }],
    });
    expect(nestApp.hello).not.toHaveBeenCalled();

    const authed = await query({
      authorization: `Bearer ${jwt.sign({ sub: '123' }, secret)}`,
    });
    await expect(authed.json()).resolves.toEqual({ data: { hello: 'world' } });
    expect(nestApp.hello).toHaveBeenCalledTimes(1);
  });

  it('should use cache', async () => {
    const onCacheSetErrorFn = vi.fn();
    await using nestApp = await createNestApp({
      cache: {
        type: 'localforage',
      },
      plugins: () => [
        {
          onCacheSet: () => ({
            onCacheSetError: onCacheSetErrorFn,
          }),
        },
      ],
    });
    await runQuery(nestApp.port);
    expect(onCacheSetErrorFn).not.toHaveBeenCalled();
  });

  describe('with @nestjs/platform-node', () => {
    it('should serve graphql-ws subscriptions', async () => {
      await using nestApp = await createNestApp(
        { subscriptions: { 'graphql-ws': true } },
        new NodeAdapter(),
      );
      const client = createClient({
        url: `ws://localhost:${nestApp.port}/graphql`,
        retryAttempts: 0,
      });
      const values: unknown[] = [];
      try {
        for await (const result of client.iterate({
          query: /* GraphQL */ `
            subscription {
              countdown(from: 2)
            }
          `,
        })) {
          values.push(result);
        }
      } finally {
        await client.dispose();
      }
      expect(values).toEqual([
        { data: { countdown: 2 } },
        { data: { countdown: 1 } },
        { data: { countdown: 0 } },
      ]);
    });

    it('should put a fetch request in the context of graphql-ws operations', async () => {
      const onContextBuildingFn = vi.fn();
      await using nestApp = await createNestApp(
        {
          subscriptions: { 'graphql-ws': true },
          plugins: () => [{ onContextBuilding: onContextBuildingFn }],
        },
        new NodeAdapter(),
      );
      const client = createClient({
        url: `ws://localhost:${nestApp.port}/graphql`,
        retryAttempts: 0,
      });
      const values: unknown[] = [];
      try {
        for await (const result of client.iterate({ query: '{ hello }' })) {
          values.push(result);
        }
      } finally {
        await client.dispose();
      }
      expect(values).toEqual([{ data: { hello: 'world' } }]);
      expect(onContextBuildingFn).toHaveBeenCalledWith(
        expect.objectContaining({
          context: expect.objectContaining({
            request: expect.objectContaining({
              url: `http://localhost:${nestApp.port}/graphql`,
            }),
          }),
        }),
      );
    });

    it('should execute queries and have the correct schema', async () => {
      await using nestApp = await createNestApp({}, new NodeAdapter());
      await runQuery(nestApp.port);
      const { schema } = nestApp.app.get(GraphQLSchemaHost);
      expect(stripIgnoredCharacters(printSchema(schema))).toBe(
        stripIgnoredCharacters(schemaSDL),
      );
    });

    it('should put the node request and response in the context', async () => {
      const onContextBuildingFn = vi.fn();
      await using nestApp = await createNestApp(
        {
          plugins: () => [
            {
              onContextBuilding: onContextBuildingFn,
            },
          ],
        },
        new NodeAdapter(),
      );
      await runQuery(nestApp.port);
      expect(onContextBuildingFn).toHaveBeenCalledWith(
        expect.objectContaining({
          context: expect.objectContaining({
            req: expect.any(NodeRequest),
            res: expect.any(NodeResponse),
          }),
        }),
      );
    });
  });
});
