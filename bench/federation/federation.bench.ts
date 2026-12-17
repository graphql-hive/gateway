import { ApolloGateway, LocalGraphQLDataSource } from '@apollo/gateway';
import { createUnifiedGraphHandler } from '@graphql-hive/router-runtime';
import { createDefaultExecutor } from '@graphql-tools/delegate';
import { normalizedExecutor } from '@graphql-tools/executor';
import { getStitchedSchemaFromSupergraphSdl } from '@graphql-tools/federation';
import { getBackboneExecutorBySchema } from '@graphql-tools/stitch';
import {
  accounts,
  createExampleSetup,
  createTenv,
  inventory,
  products,
  reviews,
} from '@internal/e2e';
import { benchConfig } from '@internal/testing';
import { fakePromise, handleMaybePromise } from '@whatwg-node/promise-helpers';
import { buildSchema, getOperationAST, GraphQLSchema, parse } from 'graphql';
import { expect, test, vi } from 'vitest';
import monolith from './monolith';

function memoize1<T extends (...args: any) => any>(fn: T): T {
  const memoize1cache = new Map();
  return function memoized(a1: Parameters<T>[0]): ReturnType<T> {
    const cachedValue = memoize1cache.get(a1);
    if (cachedValue === undefined) {
      const newValue = fn(a1);
      memoize1cache.set(a1, newValue);
      return newValue;
    }

    return cachedValue;
  } as T;
}

// Only if you want to see the latency that the gateway adds
test.skip('Monolith', async ({ bench }) => {
  const { query, operationName } = createExampleSetup(__dirname, 1000);
  const memoizedParse = memoize1(parse);
  await bench(
    'Monolith',
    () =>
      normalizedExecutor({
        schema: monolith,
        document: memoizedParse(query),
        operationName: operationName,
        contextValue: {},
      }) as Promise<void>,
  ).run();
});

test('Federation', async ({ bench }) => {
  const { fs } = createTenv(__dirname);
  const { query, operationName, result, supergraph } = createExampleSetup(
    __dirname,
    1000,
  );
  const services: Record<string, { schema: GraphQLSchema }> = {
    accounts,
    inventory,
    products,
    reviews,
  };

  const supergraphPath = await supergraph();
  const supergraphSdl = await fs.read(supergraphPath);
  type ApolloGWExecutorOpts = Parameters<ApolloGateway['executor']>[0];
  const dummyLogger: ApolloGWExecutorOpts['logger'] = {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  };
  const dummyCache: ApolloGWExecutorOpts['cache'] = {
    get: () => fakePromise(undefined),
    set: () => fakePromise(undefined),
    delete: () => fakePromise(true),
  };
  const parsedQuery = parse(query, { noLocation: true });
  const operationAST = getOperationAST(parsedQuery, operationName);

  if (!operationAST) {
    throw new Error(`Operation ${operationName} not found`);
  }

  const apolloGW = new ApolloGateway({
    logger: dummyLogger,
    supergraphSdl,
    buildService({ name }) {
      const lowercasedName = name.toLowerCase();
      const service = services[lowercasedName];
      if (!service) {
        throw new Error(`Service ${name} not found`);
      }
      return new LocalGraphQLDataSource(service.schema);
    },
  });

  let { schema: apolloGWSchema, executor: apolloGWExecutor } =
    await apolloGW.load();

  const schemaHash: string & { __fauxpaque: 'SchemaHash' } = Object.assign(
    new String(supergraphSdl) as string,
    { __fauxpaque: 'SchemaHash' } as const,
  );

  const apolloGWBench = bench('Apollo Gateway', () => {
    return handleMaybePromise(
      () =>
        apolloGWExecutor({
          document: parsedQuery,
          operationName,
          request: {
            query: query,
          },
          operation: operationAST,
          metrics: {},
          overallCachePolicy: {},
          schemaHash,
          queryHash: query,
          source: query,
          cache: dummyCache,
          schema: apolloGWSchema,
          logger: dummyLogger,
          context: {},
        }),
      (response) => {
        expect(response).toEqual(result);
      },
    );
  });

  const stitchedSchema = getStitchedSchemaFromSupergraphSdl({
    supergraphSdl,
    onSubschemaConfig(subschemaConfig) {
      const lowercasedName = subschemaConfig.name.toLowerCase();
      const service = services[lowercasedName];
      if (!service) {
        throw new Error(`Service ${subschemaConfig.name} not found`);
      }
      subschemaConfig.executor = createDefaultExecutor(service.schema);
    },
  });

  // graphql-js execute + root proxies (outer completeValue walk)
  const stitchingClassicBench = bench('Stitching (classic)', () =>
    handleMaybePromise(
      () =>
        normalizedExecutor({
          schema: stitchedSchema,
          document: parsedQuery,
          operationName: operationName,
          contextValue: {},
        }),
      (response) => {
        expect(response).toEqual(result);
      },
    ),
  );

  // Direct backbone path (no outer normalizedExecutor completeValue walk)
  const backboneExecutor = getBackboneExecutorBySchema(stitchedSchema);
  const stitchingBackboneBench = bench('Stitching (backbone)', () =>
    handleMaybePromise(
      () =>
        backboneExecutor({
          document: parsedQuery,
          operationName,
          context: {},
        }),
      (response) => {
        expect(response).toEqual(result);
      },
    ),
  );

  // run both router configurations against the same local schemas, without http overhead
  const unifiedGraph = buildSchema(supergraphSdl, { assumeValid: true });
  const subgraphExecutors = new Map(
    Object.entries(services).map(([name, { schema }]) => [
      name,
      createDefaultExecutor(schema),
    ]),
  );
  const routerBenches = [];
  for (const entityReuse of [false, true]) {
    const handleUnifiedGraph = createUnifiedGraphHandler({ entityReuse });
    const { executor } = await handleUnifiedGraph({
      unifiedGraph,
      getUnifiedGraphSDL: () => supergraphSdl,
      onSubgraphExecute(name, request) {
        const execute = subgraphExecutors.get(name.toLowerCase());
        if (!execute) {
          throw new Error(`Service ${name} not found`);
        }
        return execute(request);
      },
    });
    if (!executor) {
      throw new Error('Hive Router runtime did not provide an executor');
    }
    routerBenches.push(
      bench(
        entityReuse
          ? 'Hive Router Runtime With Entity Reuse'
          : 'Hive Router Runtime',
        () =>
          handleMaybePromise(
            () =>
              executor({ document: parsedQuery, operationName, context: {} }),
            (response) => expect(response).toEqual(result),
          ),
      ),
    );
  }

  await bench.compare(
    apolloGWBench,
    stitchingClassicBench,
    stitchingBackboneBench,
    ...routerBenches,
    benchConfig,
  );
});
