import type {
  QueryPlan,
  QueryPlannerOptions,
} from '@graphql-hive/router-query-planner';
import {
  handleFederationSupergraph,
  type UnifiedGraphHandlerOpts,
  type UnifiedGraphHandlerResult,
} from '@graphql-mesh/fusion-runtime';
import { createDefaultExecutor } from '@graphql-mesh/transport-common';
import type { SubschemaConfig } from '@graphql-tools/delegate';
import { defaultPrintFn } from '@graphql-tools/executor-common';
import {
  filterInternalFieldsAndTypes,
  getRngFromEnv,
} from '@graphql-tools/federation';
import type { ExecutionRequest, ExecutionResult } from '@graphql-tools/utils';
import { TextEncoder } from '@whatwg-node/fetch';
import {
  handleMaybePromise,
  isPromise,
  MaybePromise,
} from '@whatwg-node/promise-helpers';
import { DocumentNode, Kind } from 'graphql';
import { executeQueryPlan } from './executor';
import {
  addEntityResolutionFieldsForPubsubPublish,
  getEntityResolutionMap,
  getPubsubOperationRootFields,
  getPubsubPublishMetadata,
  handlePubsubOperationField,
  handleResultWithPubSubPublish,
} from './pubsubDirectives';
import {
  getLazyFactory,
  getLazyValue,
  handleMaybePromiseMaybeAsyncIterable,
  onSubgraphExecuteWithTransforms,
  queryPlanForExecutionRequestContext,
} from './utils';

function sha256(str: string) {
  const textEncoder = new TextEncoder();
  const utf8 = textEncoder.encode(str);
  return handleMaybePromise(
    () => crypto.subtle.digest('SHA-256', utf8),
    (hashBuffer) => {
      let hashHex = '';
      for (const bytes of new Uint8Array(hashBuffer)) {
        hashHex += bytes.toString(16).padStart(2, '0');
      }
      return hashHex;
    },
  );
}

/**
 * The version of `@graphql-hive/router-query-planner` the executor runs the plans of. It is part
 * of the key of the plans in the shared cache. The executor can't run plans of another version.
 */
const QUERY_PLANNER_VERSION = '0.0.58';

/** Query plans only depend on the supergraph and the operation, so they're safe to keep for a while. */
const QUERY_PLAN_CACHE_TTL_SECONDS = 60 * 60 * 24;

function cacheQueryPlan(
  cache: NonNullable<UnifiedGraphHandlerOpts['cache']>,
  key: string,
  queryPlan: QueryPlan,
  log: UnifiedGraphHandlerOpts['log'],
) {
  const logCacheSetError = (err: unknown) => {
    log?.debug({ err, key }, 'Unable to cache query plan');
  };
  try {
    const result = cache.set(key, queryPlan, {
      ttl: QUERY_PLAN_CACHE_TTL_SECONDS,
    });
    if (isPromise(result)) {
      result.then(() => {}, logCacheSetError);
    }
  } catch (err) {
    logCacheSetError(err);
  }
}

export async function unifiedGraphHandler(
  opts: UnifiedGraphHandlerOpts & {
    /**
     * Copies entities an earlier fetch already put in the response, instead of asking a subgraph
     * for them again, see `executeQueryPlan`. From `@graphql-mesh/fusion-runtime` once it passes it.
     */
    entityReuse?: boolean;
  },
): Promise<UnifiedGraphHandlerResult> {
  // TODO: should we do it this way? we only need the tools handler to pluck out the subgraphs
  const getSubschema = getLazyFactory(
    () => getHandledFederationSupergraph().getSubschema,
  );
  const getHandledFederationSupergraph = getLazyValue(() =>
    handleFederationSupergraph(opts),
  );

  const moduleName = '@graphql-hive/router-query-planner';
  const { QueryPlanner }: typeof import('@graphql-hive/router-query-planner') =
    await import(moduleName);
  const supergraphSdl = opts.getUnifiedGraphSDL();
  // the planner validates the limits and throws on invalid ones
  let plannerOptions:
    | (QueryPlannerOptions & {
        /** Plans `entityReuse` on the fetches, see `executeQueryPlan`. */
        entityReuse?: boolean;
      })
    | undefined;
  if (typeof opts.maxAliasesPerRequest === 'object') {
    const { '*': all, ...subgraphs } = opts.maxAliasesPerRequest;
    plannerOptions = {
      maxAliasesPerRequest: all,
      subgraphMaxAliasesPerRequest: subgraphs,
    };
  } else if (opts.maxAliasesPerRequest != null) {
    plannerOptions = { maxAliasesPerRequest: opts.maxAliasesPerRequest };
  }
  if (opts.entityReuse) {
    plannerOptions = { ...plannerOptions, entityReuse: true };
  }
  const queryPlanner = new QueryPlanner(supergraphSdl, plannerOptions);
  const entityResolutionMap = getEntityResolutionMap(opts.unifiedGraph);
  const pubsubOperationMetadataMap = getPubsubOperationRootFields(
    opts.unifiedGraph,
    entityResolutionMap,
  );
  const pubsubPublishMetadataMap = getPubsubPublishMetadata(
    opts.unifiedGraph,
    entityResolutionMap,
  );
  const entityKeys = queryPlanner.entityKeys;
  const possibleTypes = queryPlanner.possibleTypes;
  const supergraphSchema = filterInternalFieldsAndTypes(opts.unifiedGraph);
  const defaultExecutor = getLazyFactory(() =>
    createDefaultExecutor(supergraphSchema),
  );

  // Scoping the key by the supergraph itself means a schema reload (or a
  // redeploy pointing at a new supergraph) naturally stops reusing old plans,
  // without needing to explicitly invalidate anything in the shared cache.
  // the planner version keeps plans of other versions out, their shape may differ.
  // plans carry the alias limits and the entity reuse they were planned with, so gateways with
  // other options can't share them either
  const remotePlanCacheKeyPrefix = opts.cache
    ? `hive-gateway:query-plan:${QUERY_PLANNER_VERSION}:${await sha256(supergraphSdl)}:${await sha256(
        JSON.stringify([
          plannerOptions?.maxAliasesPerRequest ?? null,
          Object.entries(
            plannerOptions?.subgraphMaxAliasesPerRequest ?? {},
          ).sort(),
          // only when on, so the keys of the plans without it stay as they were
          ...(plannerOptions?.entityReuse ? ['entityReuse'] : []),
        ]),
      )}:`
    : undefined;

  const documentOperationPlanCache = new WeakMap<
    DocumentNode,
    Map<string | null, MaybePromise<QueryPlan>>
  >();

  // without progressive override the plan depends only on the document and
  // operation name, so we can skip the costly native cache key on in-memory hits
  // read once because the labels never change for a planner, and the native getter
  // throws when called while a `planAsync` of a concurrent request is in flight
  const overrideLabels = queryPlanner.overrideLabels;
  const hasProgressiveOverride =
    overrideLabels.length > 0 || queryPlanner.overridePercentages.length > 0;

  function planDocument(executionRequest: ExecutionRequest) {
    let operationCache = documentOperationPlanCache.get(
      executionRequest.document,
    );
    const operationName = executionRequest.operationName ?? null;
    if (!hasProgressiveOverride) {
      const plan = operationCache?.get(operationName);
      if (plan) {
        return plan;
      }
    }
    const activeLabels = new Set<string>();
    for (const label of overrideLabels) {
      if (opts.handleProgressiveOverride?.(label, executionRequest.context)) {
        activeLabels.add(label);
      }
    }
    const rng = getRngFromEnv() || Math.random();
    const percentageValue = rng * 100;
    const printedDocument = defaultPrintFn(executionRequest.document);
    const cacheKey = queryPlanner.computeCacheKey(
      printedDocument,
      executionRequest.operationName,
      activeLabels,
      percentageValue,
    );
    const memoryCacheKey = hasProgressiveOverride ? cacheKey : operationName;

    // we dont need to worry about releasing values. the map values in weakmap
    // will all be released when document node is GCed
    if (operationCache) {
      const plan = operationCache.get(memoryCacheKey);
      if (plan) {
        return plan;
      }
    } else {
      operationCache = new Map<string | null, MaybePromise<QueryPlan>>();
      documentOperationPlanCache.set(executionRequest.document, operationCache);
    }

    function computePlan() {
      return queryPlanner.planAsync(
        printedDocument,
        executionRequest.operationName,
        activeLabels,
        percentageValue,
        executionRequest.signal,
      );
    }

    const plan = handleMaybePromise(
      () => {
        if (!opts.cache || !remotePlanCacheKeyPrefix) {
          return computePlan();
        }
        const cache = opts.cache;
        const remoteKey = remotePlanCacheKeyPrefix + cacheKey;
        return handleMaybePromise(
          () => cache.get(remoteKey),
          (cachedPlan) =>
            cachedPlan ??
            handleMaybePromise(computePlan, (queryPlan) => {
              cacheQueryPlan(cache, remoteKey, queryPlan, opts.log);
              return queryPlan;
            }),
          (err) => {
            opts.log?.debug(
              { err, key: remoteKey },
              'Unable to read cached query plan, computing it instead',
            );
            return computePlan();
          },
        );
      },
      (queryPlan) => {
        operationCache.set(memoryCacheKey, queryPlan);
        return queryPlan;
      },
      (err) => {
        // a failed plan, like one aborted by the request that asked for it first, is planned
        // again for the next request
        operationCache.delete(memoryCacheKey);
        throw err;
      },
    );
    operationCache.set(memoryCacheKey, plan);
    return plan;
  }

  // a subgraph's transforms never change, so they're looked up once per subgraph instead of
  // finding the subgraph by name on every request. `null` when it has none
  const transformsBySubgraph = new Map<
    string,
    NonNullable<SubschemaConfig['transforms']> | null
  >();
  function executeSubgraph(
    subgraphName: string,
    executionRequest: ExecutionRequest,
  ) {
    let transforms = transformsBySubgraph.get(subgraphName);
    if (transforms === undefined) {
      transforms = getSubschema(subgraphName).transforms || null;
      if (!transforms?.length) {
        transforms = null;
      }
      transformsBySubgraph.set(subgraphName, transforms);
    }
    return transforms
      ? onSubgraphExecuteWithTransforms(
          subgraphName,
          executionRequest,
          opts.onSubgraphExecute,
          transforms,
        )
      : opts.onSubgraphExecute(subgraphName, executionRequest);
  }

  // without `@pubsubOperation` or `@pubsubPublish` fields every request goes straight to the
  // subgraph, without wrapping it in the pubsub handling
  const onSubgraphExecute =
    pubsubOperationMetadataMap.size || pubsubPublishMetadataMap.size
      ? (subgraphName: string, executionRequest: ExecutionRequest) =>
          handlePubsubOperationField(
            supergraphSchema,
            addEntityResolutionFieldsForPubsubPublish(
              supergraphSchema,
              executionRequest,
              subgraphName,
              pubsubPublishMetadataMap,
            ),
            pubsubOperationMetadataMap,
            (executionRequest) =>
              handleMaybePromiseMaybeAsyncIterable(
                () => executeSubgraph(subgraphName, executionRequest),
                (executionResult: ExecutionResult) =>
                  handleResultWithPubSubPublish(
                    supergraphSchema,
                    pubsubPublishMetadataMap,
                    executionRequest,
                    executionResult,
                  ),
              ),
          )
      : executeSubgraph;

  return {
    unifiedGraph: supergraphSchema,
    getSubgraphSchema(subgraphName: string) {
      return getSubschema(subgraphName).schema;
    },
    executor(executionRequest) {
      if (isIntrospection(executionRequest.document)) {
        return defaultExecutor(executionRequest);
      }
      // Prepare pubsub metadata for this request
      return handleMaybePromise(
        () => planDocument(executionRequest),
        (queryPlan) => {
          queryPlanForExecutionRequestContext.set(
            // setter like getter
            executionRequest.context || executionRequest.document,
            queryPlan,
          );
          return executeQueryPlan({
            supergraphSchema,
            entityKeys,
            possibleTypes,
            executionRequest,
            onSubgraphExecute,
            queryPlan,
          });
        },
      );
    },
    overrideLabels,
  };
}

/**
 * Decides if the query is an introspection query by:
 * - checking if it contains __schema or __type fields or;
 * - checking if it only queries for __typename fields on the Query type.
 */
function isIntrospection(document: DocumentNode): boolean {
  // only the top-level fields of the operations count, so there's no need to visit the document
  let onlyQueryTypenameFields = false;
  for (const definition of document.definitions) {
    if (definition.kind !== Kind.OPERATION_DEFINITION) {
      continue;
    }
    for (const selection of definition.selectionSet.selections) {
      if (selection.kind !== Kind.FIELD) {
        return onlyQueryTypenameFields;
      }
      const name = selection.name.value;
      if (name === '__schema' || name === '__type') {
        return true;
      }
      if (name !== '__typename') {
        return false;
      }
      onlyQueryTypenameFields = true;
    }
  }
  return onlyQueryTypenameFields;
}
