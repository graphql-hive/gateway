import { LegacyLogger } from '@graphql-hive/logger';
import {
  handleResolveToDirectives,
  OnSubgraphExecuteHook,
} from '@graphql-mesh/fusion-runtime';
import { buildSubgraphSchema } from '@graphql-mesh/subgraph';
import { OnDelegateHook } from '@graphql-mesh/types';
import { getInContextSDK } from '@graphql-mesh/utils';
import { SubschemaConfig } from '@graphql-tools/delegate';
import { mergeSchemas } from '@graphql-tools/schema';
import {
  asArray,
  getDirectiveExtensions,
  IResolvers,
  isDocumentNode,
  printSchemaWithDirectives,
  TypeSource,
} from '@graphql-tools/utils';
import { AsyncDisposableStack } from '@whatwg-node/disposablestack';
import { handleMaybePromise, MaybePromise } from '@whatwg-node/promise-helpers';
import {
  buildASTSchema,
  buildSchema,
  GraphQLSchema,
  isSchema,
  parse,
} from 'graphql';
import {
  handleUnifiedGraphConfig,
  UnifiedGraphConfig,
} from './handleUnifiedGraphConfig';
import {
  GatewayConfigContext,
  GatewayConfigSubgraph,
  GatewayPlugin,
} from './types';

function getSubgraphNameFromSchemaDirectives(schema: GraphQLSchema) {
  const schemaDirectives = getDirectiveExtensions(schema);
  return (
    schemaDirectives?.['transport']?.[0]?.['subgraph'] ||
    schemaDirectives?.['source']?.[0]?.['name']
  );
}

/**
 * Serve a Mesh / Federation subgraph schema.
 *
 * Executable wiring (Connect `processDirectives`, Mesh `@source` reverse
 * transforms, Federation `_entities` / `_service`, `@lookup`, pubsub) is
 * delegated to `@graphql-mesh/subgraph` `buildSubgraphSchema` so Gateway does
 * not re-implement transport-entry seeding for native `@source` / `@connect`.
 */
export function serveSubgraph<TContext extends Record<string, any>>(
  config: GatewayConfigSubgraph<TContext>,
  configContext: GatewayConfigContext,
  getUnifiedGraph: () => GraphQLSchema,
  setUnifiedGraph: (unifiedGraph: GraphQLSchema) => void,
  _onSubgraphExecuteHooks: OnSubgraphExecuteHook[],
  onDelegateHooks: OnDelegateHook<any>[],
  _instrumentation: GatewayPlugin['instrumentation'],
): {
  contextBuilder: <T>(base: T) => T;
  getSchema: () => MaybePromise<GraphQLSchema>;
  schemaInvalidator: () => void;
  unifiedGraphPlugin: GatewayPlugin;
} {
  const subgraphInConfig = config.subgraph;
  let getSubschemaConfig$: MaybePromise<boolean> | undefined;
  let subschemaConfig: SubschemaConfig = {
    schema: undefined as unknown as GraphQLSchema,
  };
  let lastLoadedUnifiedGraph: UnifiedGraphConfig | undefined;
  let transportExecutorStack: AsyncDisposableStack | undefined;
  function getSubschemaConfig() {
    if (getSubschemaConfig$ == null) {
      pausePolling();
      getSubschemaConfig$ = handleMaybePromise(
        () => handleUnifiedGraphConfig(subgraphInConfig, configContext),
        (newUnifiedGraph) => {
          if (lastLoadedUnifiedGraph === newUnifiedGraph) {
            continuePolling();
            return true;
          }
          lastLoadedUnifiedGraph = newUnifiedGraph;
          return handleMaybePromise(
            () => transportExecutorStack?.disposeAsync(),
            () => {
              transportExecutorStack = new AsyncDisposableStack();
              let loadedSchema: GraphQLSchema;
              if (isSchema(newUnifiedGraph)) {
                loadedSchema = newUnifiedGraph;
              } else if (isDocumentNode(newUnifiedGraph)) {
                loadedSchema = buildASTSchema(newUnifiedGraph, {
                  assumeValid: true,
                  assumeValidSDL: true,
                });
              } else {
                loadedSchema = buildSchema(newUnifiedGraph, {
                  assumeValid: true,
                  assumeValidSDL: true,
                });
              }

              const additionalResolvers: IResolvers[] = asArray(
                'additionalResolvers' in config
                  ? config.additionalResolvers
                  : [],
              ).filter((r) => r != null);

              const additionalTypeDefs: TypeSource[] = asArray(
                'additionalTypeDefs' in config ? config.additionalTypeDefs : [],
              ).filter((t) => t != null);

              // Mesh v2: @resolveTo hops are planned by the stitch backbone when
              // composing; here we only merge additional typeDefs / inject the
              // directive definition for subgraph-only SDL.
              const resolveToTypeDefs =
                additionalTypeDefs.length > 0
                  ? handleResolveToDirectives(
                      parse('type Query'),
                      additionalTypeDefs,
                    )
                  : undefined;

              // Capture before `buildSubgraphSchema`: Mesh mutates the input
              // schema typeMap in place (adds `_Any` / `_Entity`), so printing
              // afterwards would leak Federation runtime types into `_service`.
              const originalSdl = printSchemaWithDirectives(loadedSchema);

              return handleMaybePromise(
                () =>
                  buildSubgraphSchema(
                    {
                      typeDefs: loadedSchema,
                      ...(additionalResolvers.length
                        ? { resolvers: additionalResolvers }
                        : {}),
                    },
                    {
                      fetch: configContext.fetch,
                      log: configContext.log,
                      pubsub: configContext.pubsub,
                      cwd: configContext.cwd,
                      cache: configContext.cache,
                      ...(config.transports
                        ? { transports: config.transports as any }
                        : {}),
                    },
                  ),
                (executable) => {
                  let next = executable;
                  if (resolveToTypeDefs) {
                    next = mergeSchemas({
                      assumeValid: true,
                      assumeValidSDL: true,
                      schemas: [executable],
                      typeDefs: resolveToTypeDefs,
                    });
                  }

                  // Gateway subgraph mode historically returns the loaded Mesh
                  // SDL (including Connect `@source` / `@connect`) from
                  // `_service { sdl }`. Mesh's federation-facing printer strips
                  // those; keep the prior Gateway contract.
                  if (next.getQueryType()?.getFields()['_service']) {
                    const queryTypeName = next.getQueryType()!.name;
                    next = mergeSchemas({
                      assumeValid: true,
                      assumeValidSDL: true,
                      schemas: [next],
                      resolvers: {
                        [queryTypeName]: {
                          _service: () => ({
                            sdl: () => originalSdl,
                          }),
                        },
                      },
                    });
                  }

                  setUnifiedGraph(next);
                  subschemaConfig = {
                    name:
                      getSubgraphNameFromSchemaDirectives(loadedSchema) ||
                      getSubgraphNameFromSchemaDirectives(next) ||
                      'subgraph',
                    schema: next,
                  };
                  continuePolling();
                  return true;
                },
              );
            },
          );
        },
        (err: Error) => {
          configContext.log.error(
            `Failed to load subgraph schema: ${err.message}`,
          );
          continuePolling();
          return false;
        },
      );
    }
    return getSubschemaConfig$;
  }
  let currentTimeout: ReturnType<typeof setTimeout>;
  const pollingInterval = config.pollingInterval;
  function continuePolling() {
    if (currentTimeout) {
      clearTimeout(currentTimeout);
    }
    if (pollingInterval) {
      currentTimeout = setTimeout(() => {
        getSubschemaConfig$ = undefined;
      }, pollingInterval);
    }
  }
  function pausePolling() {
    if (currentTimeout) {
      clearTimeout(currentTimeout);
    }
  }
  return {
    contextBuilder: <T>(base: T) =>
      Object.assign(
        // @ts-expect-error - Typings are wrong in legacy Mesh
        base,
        getInContextSDK(
          getUnifiedGraph(),
          // @ts-expect-error - Typings are wrong in legacy Mesh
          [subschemaConfig],
          LegacyLogger.from(configContext.log),
          onDelegateHooks,
        ),
      ) as T,
    getSchema: () => handleMaybePromise(getSubschemaConfig, getUnifiedGraph),
    schemaInvalidator: () => {
      getSubschemaConfig$ = undefined;
    },
    unifiedGraphPlugin: {
      onDispose() {
        pausePolling();
        return transportExecutorStack?.disposeAsync();
      },
    },
  };
}
