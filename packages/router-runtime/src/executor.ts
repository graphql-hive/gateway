import { documentStringMap } from '@envelop/core';
import type {
  BatchFetchNode,
  ConditionGroup,
  CustomScalarPaths,
  EntityBatchAlias,
  FetchNode,
  FetchNodePathSegment,
  FetchRewrite,
  FlattenNodePathSegment,
  PlanNode,
  ProjectionCondition,
  ProjectionField,
  QueryPlan,
  QueryPlanner,
  RequiresSelection,
} from '@graphql-hive/router-query-planner';
import {
  getRawResponseBytes,
  isSharedRawResponse,
  requestRawResponse,
} from '@graphql-tools/executor-common';
import {
  coerceGetVariableValuesResult,
  ExecutionRequest,
  getOperationASTFromDocument,
  getOperationASTFromRequest,
  MaybeAsyncIterable,
  memoize1,
  relocatedError,
  type ExecutionResult,
} from '@graphql-tools/utils';
import {
  createDeferredPromise,
  handleMaybePromise,
  isPromise,
  type DeferredPromise,
  type MaybePromise,
} from '@whatwg-node/promise-helpers';
import {
  ASTNode,
  DocumentNode,
  FieldNode,
  FragmentDefinitionNode,
  getNamedType,
  getVariableValues,
  GraphQLError,
  GraphQLSchema,
  isInterfaceType,
  isObjectType,
  Kind,
  OperationDefinitionNode,
  OperationTypeNode,
  parse,
  VariableDefinitionNode,
  visit,
} from 'graphql';
import {
  K_ARR,
  K_OBJ,
  quotedKey,
  ResponseTape,
  ResponseWriter,
  type TapeKey,
} from './tape';
import { handleMaybePromiseMaybeAsyncIterable } from './utils';

export interface QueryPlanExecutionContext {
  /**
   * The public schema of the supergraph
   */
  supergraphSchema: GraphQLSchema;
  /**
   * The type of the operation in the document
   */
  operationType: OperationTypeNode;
  /**
   * The coerced variable values
   */
  variableValues?: Record<string, any>;
  /**
   * The final data
   */
  data: Record<string, EntityRepresentation>;
  /**
   * The final set of errors
   */
  errors: GraphQLError[];

  /**
   * The resolvable keys of every entity type in every subgraph
   */
  entityKeys: EntityKeys;

  /**
   * The member types of every abstract type
   */
  possibleTypes: PossibleTypes;

  /**
   * Original ExecutionRequest
   */
  executionRequest: ExecutionRequest;

  /**
   * The factory function that returns an executor for a subgraph
   */
  onSubgraphExecute(
    subgraphName: string,
    executionRequest: ExecutionRequest,
  ): MaybePromise<MaybeAsyncIterable<ExecutionResult>>;

  /**
   * Whether projecting the response without paths found a missing non-null field, whose error
   * needs its path.
   */
  missedNonNullField?: boolean;

  /**
   * The data as the subgraphs' response bytes, when the plan runs on a {@link ResponseTape}
   * instead of parsed objects. `data` isn't used then.
   */
  tape?: ResponseTape;
  /** The tape index of the root object, what every root fetch's data is merged into. */
  tapeRoot?: number;
}

export interface EntityRepresentation {
  __typename: string;
  [key: string]: any;
}

/**
 * The resolvable keys of every entity type, by subgraph name and then by type name. Each key is
 * the list of its top-level fields without `__typename`, so a key of `__typename` alone is empty.
 * It is what `QueryPlanner.entityKeys` gives.
 */
export type EntityKeys = QueryPlanner['entityKeys'];

/**
 * The member types of every abstract type of the public schema, by type name. It is what
 * `QueryPlanner.possibleTypes` gives.
 */
export type PossibleTypes = QueryPlanner['possibleTypes'];

function isEntityRepresentation(obj: any): obj is EntityRepresentation {
  return obj?.__typename != null;
}

/**
 * Whether an object of type `typeName` satisfies the type condition `typeCondition`, it does
 * when it is that type or one of its member types.
 */
function satisfiesTypeCondition(
  possibleTypes: PossibleTypes,
  typeName: string,
  typeCondition: string,
): boolean {
  return (
    typeName === typeCondition ||
    (Object.hasOwn(possibleTypes, typeCondition) &&
      possibleTypes[typeCondition]!.includes(typeName))
  );
}

export interface QueryPlanExecutorOptions {
  /**
   * The AST of the query plan to execute
   */
  queryPlan: QueryPlan;
  /**
   * Execution request
   */
  executionRequest: ExecutionRequest;

  /**
   * The public schema of the supergraph
   */
  supergraphSchema: GraphQLSchema;
  /**
   * The resolvable keys of every entity type in every subgraph.
   */
  entityKeys: EntityKeys;
  /**
   * The member types of every abstract type.
   */
  possibleTypes: PossibleTypes;
  /**
   * The factory function that returns an executor for a subgraph
   */
  onSubgraphExecute(
    subgraphName: string,
    executionRequest: ExecutionRequest,
  ): MaybePromise<MaybeAsyncIterable<ExecutionResult>>;
}

export function executeQueryPlan({
  queryPlan,
  executionRequest,
  onSubgraphExecute,
  supergraphSchema,
  entityKeys,
  possibleTypes,
}: QueryPlanExecutorOptions): MaybePromise<
  MaybeAsyncIterable<ExecutionResult<any>>
> {
  const schedule = getPlanSchedule(queryPlan);
  const executionContext = createQueryPlanExecutionContext({
    supergraphSchema,
    executionRequest,
    onSubgraphExecute,
    entityKeys,
    possibleTypes,
  });
  if (Array.isArray(executionContext)) {
    return { errors: executionContext };
  }
  const subscription = schedule.subscription;
  if (
    executionContext.operationType === OperationTypeNode.QUERY &&
    supportsResponseTape(queryPlan)
  ) {
    executionContext.tape = tapePool.pop() ?? new ResponseTape();
    // what the root fetches merge into, the data is an object even when none ran
    executionContext.tapeRoot = executionContext.tape.add(EMPTY_OBJECT, true);
  }
  if (!subscription) {
    return handleMaybePromise(
      () => runFetches(schedule, executionContext, schedule.waits),
      () => toExecutionResult(executionContext, queryPlan),
    );
  }
  // the subscription fetch runs once, every event it brings runs the rest of the plan
  return handleMaybePromiseMaybeAsyncIterable(
    () =>
      executeSubgraphRequest(
        subscription,
        executionContext,
        subscription.document,
        selectFetchVariables(
          executionContext.variableValues,
          subscription.node.variableUsages,
        ),
      ),
    (event: ExecutionResult) => {
      const eventContext = { ...executionContext, data: {}, errors: [] };
      mergeRootFetchResult(subscription, eventContext, event);
      return handleMaybePromise(
        () => runFetches(schedule, eventContext, schedule.eventWaits),
        () => toExecutionResult(eventContext, queryPlan),
      );
    },
    (error) => {
      const eventContext = { ...executionContext, data: {}, errors: [] };
      handleSubgraphExecutionError(
        error,
        eventContext,
        subscription.node.serviceName,
        subscription.errorPath,
      );
      // a subscription that failed has no data, like in the default executor
      return { errors: toExecutionResult(eventContext, queryPlan).errors };
    },
  );
}

function toExecutionResult(
  executionContext: QueryPlanExecutionContext,
  { projection }: QueryPlan,
): ExecutionResult {
  if (executionContext.tape) {
    return writeResponseFromTape(executionContext, projection);
  }
  const fields = getProjectedFields(projection);
  // track paths only when a missing non-null field needs an error location
  executionContext.missedNonNullField = false;
  let data = projectObject(
    executionContext.data,
    fields,
    projection.rootType,
    executionContext,
    null,
  );
  if (executionContext.missedNonNullField) {
    data = projectObject(
      executionContext.data,
      fields,
      projection.rootType,
      executionContext,
      [],
    );
  }
  const executionResult: ExecutionResult = {
    // nothing fetched without errors means every field was skipped, which is still `data: {}`
    // and the fields of failed fetches are null, like in the default executor
    data,
  };
  if (executionContext.errors.length > 0) {
    executionResult.errors = executionContext.errors.map((error) =>
      trimErrorPath(error, projection.fields),
    );
  }
  return executionResult;
}

/**
 * A fetch of the plan, with what it needs at execution that can be worked out once per plan.
 */
type ScheduledFetch = RootFetch | FlattenFetch | ScheduledBatchFetch;

interface RootFetch {
  kind: 'Fetch';
  node: FetchNode;
  document: DocumentNode;
  /** Where an error without a path points to. */
  errorPath: (string | number)[];
}

interface FlattenFetch {
  kind: 'Flatten';
  node: FetchNode;
  document: DocumentNode;
  /** Where an error that can't be pointed to an entity points to. */
  errorPath: (string | number)[];
  target: EntityTarget;
}

interface ScheduledBatchFetch {
  kind: 'BatchFetch';
  node: BatchFetchNode;
  document: DocumentNode;
  aliases: BatchAliasTarget[];
}

/** The entities a fetch or a batch alias sends, and how their representations are made. */
interface EntityTarget {
  /** The flatten paths to the entities, without duplicates. */
  paths: NormalizedFlattenNodePathSegment[][];
  requires: RequiresSelection[];
  /** The `requires` when they're flat, see {@link getFlatRequires}. */
  flatRequires: FlatRequires | null;
  inputRewrites: FetchRewrite[] | undefined;
  context: PreparedContext;
  reuse: PreparedEntityReuse | undefined;
}

/**
 * Requires of scalar fields only, under an inline fragment or not, like the most common
 * `... on User { __typename id }`. The fields of each fragment, by name.
 */
type FlatRequires = {
  typeCondition: string | undefined;
  names: string[];
  /** The names as `"name"` bytes, to look for in a response, see {@link ResponseTape}. */
  quotedNames: TapeKey[];
}[];

/** The requires as {@link FlatRequires}, `null` when they select any object. */
function getFlatRequires(requires: RequiresSelection[]): FlatRequires | null {
  const flat: FlatRequires = [];
  const fields = (selections: RequiresSelection[]) => {
    const names: string[] = [];
    for (const selection of selections) {
      if (selection.kind !== 'Field' || selection.selections?.length) {
        return null;
      }
      names.push(selection.name);
    }
    return names;
  };
  for (const selection of requires) {
    const names =
      selection.kind === 'InlineFragment'
        ? fields(selection.selections)
        : fields([selection]);
    if (!names) {
      return null;
    }
    flat.push({
      typeCondition:
        selection.kind === 'InlineFragment'
          ? selection.typeCondition
          : undefined,
      names,
      quotedNames: names.map(quotedKey),
    });
  }
  return flat;
}

/**
 * What the representation of an entity with flat requires depends on: its typename and the
 * values of the fields that apply to it, read like {@link applyRequires} reads them. Strings are
 * length prefixed so no value can pass for another. `undefined` when a value isn't a scalar.
 */
function getEntityKey(
  entity: EntityRepresentation,
  flat: FlatRequires,
  possibleTypes: PossibleTypes,
): string | undefined {
  const typename = entity.__typename;
  if (typeof typename !== 'string') {
    return undefined;
  }
  let key = `${typename.length}:${typename}`;
  for (const { typeCondition, names } of flat) {
    // like `applyRequires`, both directions count
    if (
      typeCondition !== undefined &&
      !satisfiesTypeCondition(possibleTypes, typename, typeCondition) &&
      !satisfiesTypeCondition(possibleTypes, typeCondition, typename)
    ) {
      continue;
    }
    for (const name of names) {
      const value = (entity as Record<string, unknown>)[name];
      switch (typeof value) {
        case 'string':
          key += `s${value.length}:${value}`;
          break;
        case 'number':
          key += `n${value};`;
          break;
        case 'boolean':
          key += value ? 't' : 'f';
          break;
        case 'undefined':
          key += 'u';
          break;
        default:
          if (value !== null) {
            return undefined;
          }
          key += 'z';
      }
    }
  }
  return key;
}

/**
 * Where the entities of a fetch or a batch alias might already be in the response, what the
 * planner gives with its `entityReuse` option. `sources` are flatten paths to objects of the
 * entity type, put there by the fetches it waits for. An entity whose representation is the same
 * as one of those objects' gets the `copy` fields copied from it, instead of being sent.
 */
interface EntityReuse {
  sources: FlattenNodePathSegment[][];
  copy: RequiresSelection[];
}

interface PreparedEntityReuse {
  sources: NormalizedFlattenNodePathSegment[][];
  copy: RequiresSelection[];
}

function prepareEntityReuse(node: object): PreparedEntityReuse | undefined {
  // planners with entity reuse can attach metadata to entity fetches and batch aliases
  const reuse = (node as { entityReuse?: EntityReuse }).entityReuse;
  return reuse
    ? {
        sources: reuse.sources.map(normalizeFlattenNodePath),
        copy: reuse.copy,
      }
    : undefined;
}

interface BatchAliasTarget extends EntityTarget {
  alias: EntityBatchAlias;
}

/** The `@fromContext` details of a fetch or a batch alias. */
interface PreparedContext {
  /** The context variables, every context group has its own values for them. */
  names: string[];
  /** Where the value of every variable is read from, in order of preference. */
  sources: ContextSource[][];
  /** Every distinct `parentDepth` of the sources. */
  depths: number[];
}

interface ContextSource {
  /** How many ancestors up from the entity the value is read from. */
  parentDepth: number;
  path: FetchNodePathSegment[];
}

/**
 * When the fetches of a plan run. A fetch starts once every fetch it waits for is done, a fetch
 * that doesn't run or has nothing to send is done right away.
 */
interface PlanSchedule {
  /** The fetches, in the order of the plan. */
  fetches: ScheduledFetch[];
  /** How many fetches each fetch waits for. */
  waits: number[];
  /** The fetches that wait for each fetch. */
  dependents: number[][];
  /**
   * The subscription fetch, which is the first fetch, when the operation is a subscription.
   */
  subscription?: RootFetch;
  /** How many fetches each fetch waits for after the subscription fetch brought an event. */
  eventWaits: number[];
}

/**
 * Works out the schedule of the plan's fetches from their `dependsOn`, once per plan. Fails when a
 * fetch depends on one that doesn't come before it in the plan, so there can be no cycles.
 */
const getPlanSchedule = memoize1(function getPlanSchedule(
  queryPlan: QueryPlan,
): PlanSchedule {
  const fetches: ScheduledFetch[] = [];
  const ids: { completes: number[]; dependsOn: number[] }[] = [];
  let subscription: RootFetch | undefined;
  function collect(node: PlanNode) {
    switch (node.kind) {
      case 'Sequence':
      case 'Parallel':
        node.nodes.forEach(collect);
        return;
      case 'Fetch':
        fetches.push({
          kind: 'Fetch',
          node,
          document: getDocumentNodeOfFetchingNode(node),
          errorPath: getDefaultErrorPath(node),
        });
        ids.push({ completes: [node.id], dependsOn: node.dependsOn });
        return;
      case 'Subscription': {
        if (fetches.length) {
          throw new Error('The subscription fetch must come first in the plan');
        }
        subscription = {
          kind: 'Fetch',
          node: node.primary,
          document: getDocumentNodeOfFetchingNode(node.primary),
          errorPath: getDefaultErrorPath(node.primary),
        };
        fetches.push(subscription);
        ids.push({
          completes: [node.primary.id],
          dependsOn: node.primary.dependsOn,
        });
        return;
      }
      case 'Flatten': {
        if (node.node.kind !== 'Fetch') {
          break;
        }
        const fetchNode = node.node;
        const document = getDocumentNodeOfFetchingNode(fetchNode);
        const path = normalizeFlattenNodePath(node.path);
        const errorPath = path.flatMap((segment) =>
          segment.kind === 'Field' ? [segment.name] : [],
        );
        fetches.push({
          kind: 'Flatten',
          node: fetchNode,
          document,
          errorPath: errorPath.length
            ? errorPath
            : getDefaultErrorPath(fetchNode),
          target: {
            paths: [path],
            requires: fetchNode.requires ?? [],
            flatRequires: getFlatRequires(fetchNode.requires ?? []),
            inputRewrites: fetchNode.inputRewrites,
            context: prepareContext(fetchNode),
            reuse: prepareEntityReuse(fetchNode),
          },
        });
        ids.push({ completes: [fetchNode.id], dependsOn: fetchNode.dependsOn });
        return;
      }
      case 'BatchFetch':
        fetches.push({
          kind: 'BatchFetch',
          node,
          document: getDocumentNodeOfFetchingNode(node),
          aliases: node.entityBatch.aliases.map((alias) => ({
            alias,
            paths: alias.paths.map(normalizeFlattenNodePath),
            requires: alias.requires,
            flatRequires: getFlatRequires(alias.requires),
            inputRewrites: alias.inputRewrites,
            context: prepareContext(alias),
            reuse: prepareEntityReuse(alias),
          })),
        });
        ids.push({ completes: node.completes, dependsOn: node.dependsOn });
        return;
    }
    throw new Error(`Invalid plan node: ${JSON.stringify(node)}`);
  }
  // the planner leaves the node out when no fetch can ever run, like when every
  // field is under both `@skip(if: $a)` and `@include(if: $a)`
  if (queryPlan.node) {
    collect(queryPlan.node);
  }

  const positionById = new Map<number, number>();
  ids.forEach(({ completes }, index) => {
    for (const id of completes) {
      if (positionById.has(id)) {
        throw new Error(`Multiple fetches have the id ${id}`);
      }
      positionById.set(id, index);
    }
  });
  const waits = fetches.map(() => 0);
  const dependents: number[][] = fetches.map(() => []);
  ids.forEach(({ completes, dependsOn }, index) => {
    // ids merged into one batch are one fetch
    const dependencies = new Set<number>();
    for (const id of dependsOn) {
      const dependency = positionById.get(id);
      if (dependency == null || dependency >= index) {
        throw new Error(
          `Fetch ${completes[0]} depends on fetch ${id} that does not come before it`,
        );
      }
      dependencies.add(dependency);
    }
    waits[index] = dependencies.size;
    for (const dependency of dependencies) {
      dependents[dependency]!.push(index);
    }
  });

  const eventWaits = waits.slice();
  if (subscription) {
    for (const dependent of dependents[0]!) {
      eventWaits[dependent]!--;
    }
    // the subscription fetch itself is done, no event starts it again
    eventWaits[0] = -1;
  }
  return { fetches, waits, dependents, subscription, eventWaits };
});

function prepareContext(
  context: Pick<FetchNode, 'contextVariables' | 'contextRewrites'>,
): PreparedContext {
  const names = [...(context.contextVariables ?? [])];
  for (const rewrite of context.contextRewrites ?? []) {
    if (!names.includes(rewrite.renameKeyTo)) {
      names.push(rewrite.renameKeyTo);
    }
  }
  const sources = names.map((name) =>
    (context.contextRewrites ?? [])
      .filter((rewrite) => rewrite.renameKeyTo === name)
      .map((rewrite) => {
        let parentDepth = 0;
        while (rewrite.path[parentDepth] === 'Parent') {
          parentDepth++;
        }
        return { parentDepth, path: rewrite.path.slice(parentDepth) };
      }),
  );
  const depths = [
    ...new Set(sources.flat().map((source) => source.parentDepth)),
  ];
  return { names, sources, depths };
}

/**
 * Starts every fetch once the fetches it waits for are done, `waits` says how many each one waits
 * for at first. A fetch with fewer than zero waits never starts. Resolves when every fetch that
 * started is done.
 */
function runFetches(
  schedule: PlanSchedule,
  executionContext: QueryPlanExecutionContext,
  initialWaits: number[],
): MaybePromise<void> {
  const waits = initialWaits.slice();
  let running = 0;
  let deferred: DeferredPromise<void> | undefined;
  let syncError: { error: unknown } | undefined;
  // once the plan failed nothing new starts, the result is thrown away anyway
  let failed = false;
  const fail = (error: unknown) => {
    failed = true;
    if (deferred) {
      deferred.reject(error);
    } else {
      syncError ??= { error };
    }
  };
  const release = (index: number) => {
    for (const dependent of schedule.dependents[index]!) {
      if (--waits[dependent]! === 0) {
        start(dependent);
      }
    }
  };
  const start = (index: number) => {
    if (failed) {
      return;
    }
    let result: MaybePromise<unknown>;
    try {
      result = executeFetch(schedule.fetches[index]!, executionContext);
    } catch (error) {
      return fail(error);
    }
    if (!isPromise(result)) {
      return release(index);
    }
    running++;
    result.then(() => {
      running--;
      if (failed) {
        return;
      }
      release(index);
      if (!running) {
        deferred?.resolve();
      }
    }, fail);
  };
  // picked before any starts, starting one can bring the waits of others to zero
  const ready = waits.flatMap((count, index) => (count === 0 ? [index] : []));
  ready.forEach(start);
  if (syncError) {
    throw syncError.error;
  }
  if (!running) {
    return;
  }
  deferred = createDeferredPromise();
  return deferred.promise;
}

function executeFetch(
  fetch: ScheduledFetch,
  executionContext: QueryPlanExecutionContext,
): MaybePromise<unknown> {
  switch (fetch.kind) {
    case 'Fetch': {
      // the `@include`/`@skip` around the fetch and on its fields decide whether it runs
      if (!shouldRun(fetch.node.runIf, executionContext.variableValues)) {
        return;
      }
      return executeRootFetch(fetch, executionContext);
    }
    case 'Flatten': {
      if (!shouldRun(fetch.node.runIf, executionContext.variableValues)) {
        return;
      }
      // a flattened fetch without requires re-enters a root type, like `query` in
      // `mutation { do { query { x } } }`
      if (!fetch.node.requires) {
        return executeRootFetch(fetch, executionContext);
      }
      const collected = executionContext.tape
        ? collectEntitiesFromTape(
            fetch.target,
            executionContext,
            executionContext.entityKeys[fetch.node.serviceName],
          )
        : collectEntities(
            executionContext.data,
            fetch.target,
            executionContext,
            executionContext.entityKeys[fetch.node.serviceName],
          );
      if (!collected.entities.length) {
        return;
      }
      return executeFlattenFetch(fetch, executionContext, collected);
    }
    case 'BatchFetch': {
      const batchContext = prepareBatchFetchContext(fetch, executionContext);
      if (!batchContext) {
        return;
      }
      return executeBatchFetch(fetch, executionContext, batchContext);
    }
  }
}

/**
 * Cuts the error path at the first key the client didn't ask for. A subgraph's path can go into a
 * field the gateway fetched for itself, like a `@requires` field or `_entities`, and that key means
 * nothing to the client. The error points at the closest value it asked for then, and an error
 * with no such value has no path.
 */
function trimErrorPath(
  error: GraphQLError,
  rootFields: ProjectionField[],
): GraphQLError {
  const path = error.path;
  // no fields to check against, every path would go
  if (!path?.length || !rootFields.length) {
    return error;
  }
  let fields = rootFields;
  const cut = path.findIndex((segment) => {
    if (typeof segment !== 'string') {
      return false;
    }
    // a response key can have a field per type, their selections all count
    const asked = fields.filter(
      (field) => (field.alias ?? field.name) === segment,
    );
    if (!asked.length) {
      return true;
    }
    fields = asked.flatMap((field) => field.selections ?? []);
    return false;
  });
  if (cut === -1) {
    return error;
  }
  if (cut > 0) {
    return relocatedError(error, path.slice(0, cut));
  }
  return new GraphQLError(error.message, {
    nodes: error.nodes,
    source: error.source,
    positions: error.positions,
    originalError: error,
    extensions: error.extensions,
  });
}

interface CreateExecutionContextOpts {
  supergraphSchema: GraphQLSchema;
  executionRequest: ExecutionRequest;
  entityKeys: EntityKeys;
  possibleTypes: PossibleTypes;
  onSubgraphExecute(
    subgraphName: string,
    executionRequest: ExecutionRequest,
  ): MaybePromise<MaybeAsyncIterable<ExecutionResult>>;
}

const globalEmpty = {};

function createQueryPlanExecutionContext({
  supergraphSchema,
  executionRequest,
  onSubgraphExecute,
  entityKeys,
  possibleTypes,
}: CreateExecutionContextOpts): QueryPlanExecutionContext | GraphQLError[] {
  const operation = getOperationASTFromRequest(executionRequest);

  let variableValues = executionRequest.variables;
  if (operation.variableDefinitions) {
    // graphql 16 returns `{ coerced }`; graphql 17 returns `{ variableValues }`.
    const variableValuesResult = coerceGetVariableValuesResult(
      getVariableValues(
        supergraphSchema,
        operation.variableDefinitions,
        variableValues || globalEmpty,
      ),
    );
    if ('errors' in variableValuesResult) {
      // bad variables are a bad request, like in the default executor
      return variableValuesResult.errors.map((error) => {
        Object.defineProperty(error, 'extensions', {
          value: {
            ...error.extensions,
            http: { ...(error.extensions?.['http'] || {}), status: 400 },
          },
        });
        return error;
      });
    }
    variableValues = variableValuesResult.variableValues.coerced;
  }
  return {
    supergraphSchema,
    operationType: operation.operation,
    variableValues,
    data: {},
    errors: [],
    entityKeys,
    possibleTypes,
    onSubgraphExecute,
    executionRequest,
  };
}

type NormalizedFlattenNodePathSegment =
  | { kind: 'Field'; name: string; key: TapeKey }
  | { kind: 'Cast'; typeCondition: string[] }
  | { kind: 'List' };

/**
 * Entities whose context variables have the same values. Every group is sent with its own
 * representations and context variables.
 */
interface ContextGroup {
  variables: Record<string, unknown>;
  representations: EntityRepresentation[];
  identityToIndex: Map<string, number>;
}

/**
 * The collected entities, as parallel arrays indexed by the entity's position in the collection
 * order, so there is no object per entity.
 */
interface CollectedEntities {
  groups: ContextGroup[];
  /** Where the representations of every group start, plus where the last group ends. */
  offsets: number[];
  entities: EntityRepresentation[];
  /**
   * The index of every entity's representation in the representations of all groups,
   * concatenated in group order.
   */
  indexes: number[];
  /**
   * The path to every entity is its prefix, followed by its list index when it isn't `-1`.
   * Entities of the same list share the prefix.
   */
  pathPrefixes: (string | number)[][];
  listIndexes: number[];
}

function getEntityPath(
  collected: CollectedEntities,
  position: number,
): (string | number)[] {
  const prefix = collected.pathPrefixes[position]!;
  const listIndex = collected.listIndexes[position]!;
  return listIndex === -1 ? prefix : [...prefix, listIndex];
}

/**
 * The positions of the entities of every representation, as `positions[starts[i]..starts[i+1]]`
 * for the representation `i`, in collection order. Only errors need it.
 */
function getEntityPositionsByIndex(collected: CollectedEntities): {
  starts: Int32Array;
  positions: Int32Array;
} {
  const { indexes } = collected;
  const representations = collected.offsets[collected.offsets.length - 1]!;
  const starts = new Int32Array(representations + 1);
  for (const index of indexes) {
    starts[index + 1]!++;
  }
  for (let i = 0; i < representations; i++) {
    starts[i + 1]! += starts[i]!;
  }
  const next = starts.slice(0, representations);
  const positions = new Int32Array(indexes.length);
  for (let position = 0; position < indexes.length; position++) {
    positions[next[indexes[position]!]!++] = position;
  }
  return { starts, positions };
}

/** The error at every entity that sent a representation in `range`. */
function relocateToEntities(
  error: GraphQLError,
  collected: CollectedEntities,
  range: RepresentationRange,
  relocated: GraphQLError[],
): void {
  // append directly because the entity list can exceed the argument limit for spread
  for (let position = 0; position < collected.indexes.length; position++) {
    const index = collected.indexes[position]!;
    if (index >= range.start && index < range.end) {
      relocated.push(relocatedError(error, getEntityPath(collected, position)));
    }
  }
}

/** The paths of the entities that sent the representation `index`. */
function getRepresentationPaths(
  collected: CollectedEntities,
  byIndex: ReturnType<typeof getEntityPositionsByIndex>,
  index: number,
): (string | number)[][] {
  const paths: (string | number)[][] = [];
  for (let i = byIndex.starts[index]!; i < byIndex.starts[index + 1]!; i++) {
    paths.push(getEntityPath(collected, byIndex.positions[i]!));
  }
  return paths;
}

interface BatchAliasPreparedContext extends CollectedEntities {
  alias: BatchAliasTarget;
}

interface BatchPreparedContext {
  byAlias: Map<string, BatchAliasPreparedContext>;
  /**
   * The waves that have representations. A wave is the n-th context group of every alias,
   * without context variables there is one wave.
   */
  waves: number[];
}

/** The representations a request sends, by their index in {@link CollectedEntity}. */
interface RepresentationRange {
  start: number;
  end: number;
}

function normalizeFlattenNodePath(
  path: FlattenNodePathSegment[],
): NormalizedFlattenNodePathSegment[] {
  const normalized: NormalizedFlattenNodePathSegment[] = [];
  for (const segment of path) {
    if (segment === '@') {
      normalized.push({ kind: 'List' });
      continue;
    } else if ('Field' in segment) {
      normalized.push({
        kind: 'Field',
        name: segment.Field,
        key: quotedKey(segment.Field),
      });
    } else if ('TypeCondition' in segment) {
      normalized.push({ kind: 'Cast', typeCondition: segment.TypeCondition });
    } else {
      throw new Error(
        `Unsupported flatten path segment received from query planner: ${JSON.stringify(segment)}`,
      );
    }
  }
  return normalized;
}

/**
 * Whether a fetch or a batch alias with the given `runIf` runs. It runs when any of the
 * condition groups holds, and always when there is no `runIf`. A group holds when every
 * `includeIf` variable is `true` and no `skipIf` variable is.
 */
function shouldRun(
  runIf: ConditionGroup[] | undefined,
  variableValues: Record<string, any> | undefined,
): boolean {
  return (
    !runIf ||
    runIf.some(
      (group) =>
        (group.includeIf ?? []).every(
          (name) => variableValues?.[name] === true,
        ) &&
        !(group.skipIf ?? []).some((name) => variableValues?.[name] === true),
    )
  );
}

/**
 * Selects the value at `path`, from `index` on, in `value`, keeping the shape of lists along the
 * way. Returns `undefined` when the path doesn't apply to the value.
 */
function selectContextValue(
  value: unknown,
  path: FetchNodePathSegment[],
  index: number,
  possibleTypes: PossibleTypes,
): unknown {
  if (index === path.length || value == null) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(
      (item) => selectContextValue(item, path, index, possibleTypes) ?? null,
    );
  }
  if (typeof value !== 'object') {
    return undefined;
  }
  const segment = path[index]!;
  if (segment === 'Parent') {
    return undefined;
  }
  if ('Key' in segment) {
    if (!Object.hasOwn(value, segment.Key)) {
      return undefined;
    }
    return selectContextValue(
      (value as Record<string, unknown>)[segment.Key],
      path,
      index + 1,
      possibleTypes,
    );
  }
  const typename = (value as Record<string, unknown>)['__typename'];
  if (
    typeof typename !== 'string' ||
    !segment.TypenameEquals.some((typeCondition) =>
      satisfiesTypeCondition(possibleTypes, typename, typeCondition),
    )
  ) {
    return undefined;
  }
  return selectContextValue(value, path, index + 1, possibleTypes);
}

/**
 * Walks every path, collects the entities and deduplicates their representations. The entities
 * are grouped by the values of their context variables, which are read from the entity or its
 * ancestors as the context rewrites describe. Without context variables there is a single group.
 */
function collectEntities(
  data: Record<string, any>,
  {
    paths,
    requires,
    flatRequires,
    inputRewrites,
    context,
    reuse,
  }: EntityTarget,
  { possibleTypes, errors }: QueryPlanExecutionContext,
  subgraphKeys: Record<string, string[][]> | undefined,
): CollectedEntities {
  const { names, sources, depths } = context;
  const keysOf = (entity: EntityRepresentation) =>
    subgraphKeys && Object.hasOwn(subgraphKeys, entity.__typename)
      ? subgraphKeys[entity.__typename]
      : undefined;
  // a response with errors can contain nulls that aren't safe to reuse
  const reusable =
    reuse && !errors.length
      ? indexReusableEntities(data, reuse, requires, possibleTypes, keysOf)
      : undefined;
  // flat requires identify duplicates directly unless context or reuse also needs the representation
  const flat = !names.length && !reusable ? flatRequires : null;
  // the index of the representation of the entities with the same key, -1 when not sent
  const indexByEntityKey = new Map<string, number>();
  const groups: ContextGroup[] = [];
  const groupIndexByValues = new Map<string, number>();
  if (!names.length) {
    groups.push({
      variables: {},
      representations: [],
      identityToIndex: new Map(),
    });
  }
  // entities that read their values from the same objects land in the same group
  let lastAncestors: unknown[] | undefined;
  let lastGroupIndex = 0;
  function resolveGroupIndex(entity: object, ancestors: object[]): number {
    if (!names.length) {
      return 0;
    }
    const ancestor = (depth: number) =>
      depth === 0 ? entity : ancestors[ancestors.length - depth];
    const currentAncestors = depths.map(ancestor);
    if (
      lastAncestors &&
      currentAncestors.every((current, i) => current === lastAncestors![i])
    ) {
      return lastGroupIndex;
    }
    lastAncestors = currentAncestors;
    const values = sources.map((candidates) => {
      for (const source of candidates) {
        const from = ancestor(source.parentDepth);
        if (from === undefined) {
          continue;
        }
        const value = selectContextValue(from, source.path, 0, possibleTypes);
        if (value !== undefined) {
          return value;
        }
      }
      // null like apollo does, the subgraph enforces the argument nullability
      return null;
    });
    const key = stableStringify(values);
    let index = groupIndexByValues.get(key);
    if (index == null) {
      index = groups.length;
      groupIndexByValues.set(key, index);
      groups.push({
        variables: Object.fromEntries(
          names.map((name, i) => [name, values[i]]),
        ),
        representations: [],
        identityToIndex: new Map(),
      });
    }
    lastGroupIndex = index;
    return index;
  }

  const entities: EntityRepresentation[] = [];
  // the index in the group until the groups are known, then the index in all groups
  const indexes: number[] = [];
  const groupIndexes: number[] = [];
  const pathPrefixes: (string | number)[][] = [];
  const listIndexes: number[] = [];
  function collect(
    entity: unknown,
    pathPrefix: (string | number)[],
    listIndex: number,
    ancestors: object[],
  ) {
    if (!isEntityRepresentation(entity)) {
      return;
    }
    const entityKey = flat
      ? getEntityKey(entity, flat, possibleTypes)
      : undefined;
    if (entityKey !== undefined) {
      const known = indexByEntityKey.get(entityKey);
      if (known !== undefined) {
        if (known !== -1) {
          entities.push(entity);
          indexes.push(known);
          groupIndexes.push(0);
          pathPrefixes.push(pathPrefix);
          listIndexes.push(listIndex);
        }
        return;
      }
    }
    const groupIndex = resolveGroupIndex(entity, ancestors);
    const group = groups[groupIndex]!;
    const representation = projectRequires(
      requires,
      entity,
      possibleTypes,
      keysOf(entity),
    );
    if (!representation) {
      if (entityKey !== undefined) {
        indexByEntityKey.set(entityKey, -1);
      }
      return;
    }
    if (inputRewrites?.length) {
      applyRewrites(representation, inputRewrites, possibleTypes);
    }
    const identity = getRepresentationIdentity(representation);
    if (reusable) {
      const source = reusable.get(identity);
      // the planner never reuses with rewrites or context, so the identities are comparable
      const copied = source && copyFields(source, reuse!.copy, {});
      if (copied) {
        // nothing is sent for it, so there are no errors or rewrites to apply
        deepMerge(entity, copied, undefined);
        return;
      }
    }
    let indexInGroup = group.identityToIndex.get(identity);
    if (indexInGroup == null) {
      indexInGroup = group.representations.length;
      group.identityToIndex.set(identity, indexInGroup);
      group.representations.push(representation);
    }
    if (entityKey !== undefined) {
      indexByEntityKey.set(entityKey, indexInGroup);
    }
    entities.push(entity);
    indexes.push(indexInGroup);
    groupIndexes.push(groupIndex);
    pathPrefixes.push(pathPrefix);
    listIndexes.push(listIndex);
  }

  for (const path of paths) {
    traverseFlattenPath(
      data,
      path,
      0,
      possibleTypes,
      [],
      [],
      (value, valuePath, ancestors) => {
        // the path is changed as the traversal goes on, the entities keep a copy
        const pathPrefix = valuePath.slice();
        if (Array.isArray(value)) {
          for (let index = 0; index < value.length; index++) {
            collect(value[index], pathPrefix, index, ancestors);
          }
        } else {
          collect(value, pathPrefix, -1, ancestors);
        }
      },
    );
  }

  const offsets = [0];
  for (const group of groups) {
    offsets.push(offsets[offsets.length - 1]! + group.representations.length);
  }
  if (groups.length > 1) {
    for (let position = 0; position < indexes.length; position++) {
      indexes[position]! += offsets[groupIndexes[position]!]!;
    }
  }
  return { groups, offsets, entities, indexes, pathPrefixes, listIndexes };
}

/**
 * The key that tells representations apart. A representation of a single scalar key field, the
 * most common, gets one without serializing it. A representation that is the same as another
 * but has its fields in another order gets another key and is sent twice, the planner's requires
 * give the fields of all representations of a fetch the same order.
 */
function getRepresentationIdentity(representation: EntityRepresentation) {
  let field: string | undefined;
  for (const key in representation) {
    if (key === '__typename') {
      continue;
    }
    if (field !== undefined) {
      return serializeRepresentation(representation);
    }
    field = key;
  }
  if (field !== undefined) {
    // can't be mistaken for JSON, which starts with `{`
    const value = representation[field];
    if (typeof value === 'string') {
      return `${representation.__typename}\0${field}\0s${value}`;
    }
    if (typeof value === 'number') {
      return `${representation.__typename}\0${field}\0n${value}`;
    }
  }
  return serializeRepresentation(representation);
}

/**
 * The objects at the reuse sources that have every field of a representation, by the identity
 * their representation would have. The first of the same identity is kept.
 */
function indexReusableEntities(
  data: Record<string, any>,
  reuse: PreparedEntityReuse,
  requires: RequiresSelection[],
  possibleTypes: PossibleTypes,
  keysOf: (entity: EntityRepresentation) => string[][] | undefined,
): Map<string, Record<string, unknown>> {
  const reusable = new Map<string, Record<string, unknown>>();
  const index = (source: unknown) => {
    if (!isEntityRepresentation(source) || !holdsEveryField(source, requires)) {
      return;
    }
    const representation = projectRequires(
      requires,
      source,
      possibleTypes,
      keysOf(source),
    );
    if (!representation) {
      return;
    }
    const identity = getRepresentationIdentity(representation);
    if (!reusable.has(identity)) {
      reusable.set(identity, source);
    }
  };
  for (const source of reuse.sources) {
    traverseFlattenPath(data, source, 0, possibleTypes, [], [], (value) => {
      if (Array.isArray(value)) {
        value.forEach(index);
      } else {
        index(value);
      }
    });
  }
  return reusable;
}

/**
 * Whether `value` has every field of `selections`, none of them null, like the router checks. An
 * entity with a missing or null key can't be told apart from another one like it, so it's never
 * copied from. A field is read under its name, like the representation reads it.
 */
function holdsEveryField(
  value: unknown,
  selections: RequiresSelection[] | undefined,
): boolean {
  if (value == null) {
    return false;
  }
  if (Array.isArray(value)) {
    return value.every((item) => holdsEveryField(item, selections));
  }
  if (typeof value !== 'object') {
    return !selections?.length;
  }
  return (selections ?? []).every((selection) =>
    selection.kind === 'InlineFragment'
      ? holdsEveryField(value, selection.selections)
      : selection.kind === 'Field' &&
        Object.hasOwn(value, selection.name) &&
        holdsEveryField(
          (value as Record<string, unknown>)[selection.name],
          selection.selections,
        ),
  );
}

/**
 * Copies the fields of `source` that `selections` select into `copied`, under their response
 * keys like a subgraph would return them. `null` when any is missing, the subgraph is asked then.
 */
function copyFields(
  source: Record<string, unknown>,
  selections: RequiresSelection[],
  copied: Record<string, unknown>,
): Record<string, unknown> | null {
  for (const selection of selections) {
    if (selection.kind === 'InlineFragment') {
      if (!copyFields(source, selection.selections, copied)) {
        return null;
      }
      continue;
    }
    if (selection.kind !== 'Field') {
      return null;
    }
    const key = selection.alias ?? selection.name;
    if (!Object.hasOwn(source, key)) {
      return null;
    }
    const value = selection.selections?.length
      ? copyNestedValue(source[key], selection.selections)
      : copyLeafValue(source[key]);
    if (value === undefined) {
      return null;
    }
    copied[key] = value;
  }
  return copied;
}

function copyNestedValue(
  value: unknown,
  selections: RequiresSelection[],
): unknown {
  if (value === null) {
    return null;
  }
  if (Array.isArray(value)) {
    const items = new Array(value.length);
    for (let i = 0; i < value.length; i++) {
      const item = copyNestedValue(value[i], selections);
      if (item === undefined) {
        return undefined;
      }
      items[i] = item;
    }
    return items;
  }
  if (typeof value === 'object') {
    return (
      copyFields(value as Record<string, unknown>, selections, {}) ?? undefined
    );
  }
  return undefined;
}

/** A scalar, an object of a custom scalar gets its own copy so no merge changes the source. */
function copyLeafValue(value: unknown): unknown {
  return value !== null && typeof value === 'object'
    ? structuredClone(value)
    : value;
}

function serializeRepresentation(representation: EntityRepresentation) {
  try {
    return JSON.stringify(representation);
  } catch {
    // like a bigint of a custom scalar
    return stableStringify(representation);
  }
}

/**
 * Calls `callback` for every value at `flattenPath`, from `index` on, along with its path and the
 * objects holding the fields walked to get there (nearest last).
 */
function traverseFlattenPath(
  current: unknown,
  flattenPath: NormalizedFlattenNodePathSegment[],
  index: number,
  possibleTypes: PossibleTypes,
  path: (string | number)[],
  ancestors: object[],
  callback: (
    value: unknown,
    path: (string | number)[],
    ancestors: object[],
  ) => void,
): void {
  if (current == null) {
    return;
  }
  const segment = flattenPath[index];
  if (!segment /* same as index === flattenPath.length */) {
    callback(current, path, ancestors);
    return;
  }
  switch (segment.kind) {
    case 'Field': {
      if (Array.isArray(current)) {
        for (const item of current) {
          traverseFlattenPath(
            item,
            flattenPath,
            index,
            possibleTypes,
            path,
            ancestors,
            callback,
          );
        }
        return;
      }
      if (typeof current === 'object') {
        path.push(segment.name);
        ancestors.push(current);
        const next = (current as Record<string, any>)[segment.name];
        traverseFlattenPath(
          next,
          flattenPath,
          index + 1,
          possibleTypes,
          path,
          ancestors,
          callback,
        );
        ancestors.pop();
        path.pop();
      }
      return;
    }
    case 'List': {
      if (Array.isArray(current)) {
        for (let item = 0; item < current.length; item++) {
          path.push(item);
          traverseFlattenPath(
            current[item],
            flattenPath,
            index + 1,
            possibleTypes,
            path,
            ancestors,
            callback,
          );
          path.pop();
        }
      }
      return;
    }
    case 'Cast': {
      if (Array.isArray(current)) {
        for (const item of current) {
          traverseFlattenPath(
            item,
            flattenPath,
            index,
            possibleTypes,
            path,
            ancestors,
            callback,
          );
        }
        return;
      }
      if (typeof current === 'object') {
        // an object without `__typename` satisfies any type condition
        const typename = (current as Record<string, unknown>)['__typename'];
        if (
          typeof typename !== 'string' ||
          segment.typeCondition.some((typeCondition) =>
            satisfiesTypeCondition(possibleTypes, typename, typeCondition),
          )
        ) {
          traverseFlattenPath(
            current,
            flattenPath,
            index + 1,
            possibleTypes,
            path,
            ancestors,
            callback,
          );
        }
      }
    }
  }
}

function prepareBatchFetchContext(
  batchFetch: ScheduledBatchFetch,
  executionContext: QueryPlanExecutionContext,
): BatchPreparedContext | null {
  const byAlias = new Map<string, BatchAliasPreparedContext>();
  // the planner shares a representations variable only between aliases with the same requires,
  // rewrites, context and paths, so they also share the collected entities
  const collectedByVariableName = new Map<string, CollectedEntities>();

  for (const alias of batchFetch.aliases) {
    if (!shouldRun(alias.alias.runIf, executionContext.variableValues)) {
      // an alias that's off collects no entities and sends `[]`, the planner shares a
      // representations variable only between aliases with the same `runIf`
      byAlias.set(alias.alias.alias, {
        groups: [],
        offsets: [0],
        entities: [],
        indexes: [],
        pathPrefixes: [],
        listIndexes: [],
        alias,
      });
      continue;
    }
    let collected = collectedByVariableName.get(
      alias.alias.representationsVariableName,
    );
    if (!collected) {
      collected = executionContext.tape
        ? collectEntitiesFromTape(
            alias,
            executionContext,
            executionContext.entityKeys[batchFetch.node.serviceName],
          )
        : collectEntities(
            executionContext.data,
            alias,
            executionContext,
            executionContext.entityKeys[batchFetch.node.serviceName],
          );
      collectedByVariableName.set(
        alias.alias.representationsVariableName,
        collected,
      );
    }
    byAlias.set(alias.alias.alias, { ...collected, alias });
  }

  const waveCount = Math.max(
    0,
    ...Array.from(byAlias.values(), (alias) => alias.groups.length),
  );
  const waves: number[] = [];
  for (let wave = 0; wave < waveCount; wave++) {
    for (const alias of byAlias.values()) {
      if (alias.groups[wave]?.representations.length) {
        waves.push(wave);
        break;
      }
    }
  }
  if (!waves.length) {
    return null;
  }

  return { byAlias, waves };
}

function getBatchWaveVariables(
  batchContext: BatchPreparedContext,
  wave: number,
): Record<string, unknown> {
  const variables: Record<string, unknown> = Object.create(null);
  const aliases = Array.from(batchContext.byAlias.values());
  for (const alias of aliases) {
    Object.assign(variables, alias.groups[wave]?.variables);
  }
  // an alias with fewer groups still needs its context variables, it just sends no representations
  for (const alias of aliases) {
    if (alias.groups[wave]) {
      continue;
    }
    for (const name of alias.alias.context.names) {
      if (!(name in variables)) {
        variables[name] = alias.groups[0]?.variables[name] ?? null;
      }
    }
  }
  for (const alias of aliases) {
    // Always attach the representations variable, even when it resolved to an
    // empty list. The batched `_entities` document declares every alias's
    // `$representations` as a required `[_Any!]!`, so skipping an empty alias
    // sends an operation that declares a variable it never provides — which the
    // subgraph rejects wholesale, failing the sibling aliases that *did* have
    // representations. Sending `[]` keeps the operation valid
    // (`_entities(representations: [])` simply returns `[]`).
    variables[alias.alias.alias.representationsVariableName] ??=
      alias.groups[wave]?.representations ?? [];
  }
  return variables;
}

/**
 * Merges the entities a request returned into the entities they were collected from.
 */
function mergeEntities(
  returnedEntities: EntityRepresentation[],
  collected: CollectedEntities,
  range: RepresentationRange,
  customScalarPaths: CustomScalarPaths | undefined,
) {
  const { entities, indexes } = collected;
  for (let position = 0; position < entities.length; position++) {
    const index = indexes[position]!;
    if (index < range.start || index >= range.end) {
      continue;
    }
    const entity = returnedEntities[index - range.start];
    const target = entities[position];
    if (!target || !entity) {
      continue;
    }
    deepMerge(target, entity, customScalarPaths);
  }
}

function normalizeBatchFetchErrors(
  errors: readonly GraphQLError[],
  batchContext: BatchPreparedContext,
  ranges: Map<string, RepresentationRange>,
): GraphQLError[] {
  if (!errors.length) {
    return [];
  }

  const relocated: GraphQLError[] = [];
  const byIndexOfAlias = new Map<
    string,
    ReturnType<typeof getEntityPositionsByIndex>
  >();
  for (const error of errors) {
    const errorPath = error.path;
    if (!errorPath || errorPath.length === 0) {
      relocated.push(error);
      continue;
    }

    const aliasName = errorPath[0];
    if (typeof aliasName !== 'string') {
      relocated.push(error);
      continue;
    }

    const aliasContext = batchContext.byAlias.get(aliasName);
    const range = ranges.get(aliasName);
    if (!aliasContext || !range) {
      relocated.push(error);
      continue;
    }

    const entityIndex = errorPath[1];
    if (entityIndex === undefined) {
      // the whole aliased _entities field failed, so every entity in it failed
      relocateToEntities(error, aliasContext, range, relocated);
      continue;
    }
    if (typeof entityIndex !== 'number') {
      relocated.push(error);
      continue;
    }

    const index = range.start + entityIndex;
    let byIndex = byIndexOfAlias.get(aliasName);
    if (!byIndex) {
      byIndex = getEntityPositionsByIndex(aliasContext);
      byIndexOfAlias.set(aliasName, byIndex);
    }
    const mappedPaths =
      index < range.end
        ? getRepresentationPaths(aliasContext, byIndex, index)
        : null;
    if (!mappedPaths?.length) {
      relocated.push(error);
      continue;
    }

    const tail = errorPath.slice(2);
    for (const mappedPath of mappedPaths) {
      relocated.push(relocatedError(error, [...mappedPath, ...tail]));
    }
  }

  return relocated;
}

function executeBatchFetch(
  batchFetch: ScheduledBatchFetch,
  executionContext: QueryPlanExecutionContext,
  batchContext: BatchPreparedContext,
): MaybePromise<any> {
  const batchFetchNode = batchFetch.node;
  const selectedVariables = selectFetchVariables(
    executionContext.variableValues,
    batchFetchNode.variableUsages,
  );

  const { byAlias, waves } = batchContext;
  // every wave repeats all batch aliases, each with its own representations and context values
  const requests = splitContextGroups(
    waves,
    batchFetchNode.maxContextGroups,
    batchFetch.document,
    batchFetch.aliases.flatMap((alias) => [
      ...alias.context.names,
      alias.alias.representationsVariableName,
    ]),
  );

  return waitAll(
    requests.map(({ groups: chunk, aliased }) => {
      const ranges = new Map<string, RepresentationRange>();
      for (const [aliasName, aliasContext] of byAlias) {
        const offsetAt = (wave: number) =>
          aliasContext.offsets[Math.min(wave, aliasContext.groups.length)]!;
        ranges.set(aliasName, {
          start: offsetAt(chunk[0]!),
          end: offsetAt(chunk[chunk.length - 1]! + 1),
        });
      }

      const variablesForFetch: Record<string, any> = selectedVariables
        ? { ...selectedVariables }
        : Object.create(null);
      chunk.forEach((wave, group) => {
        const waveVariables = getBatchWaveVariables(batchContext, wave);
        Object.assign(
          variablesForFetch,
          aliased
            ? renameGroupVariables(
                waveVariables,
                aliased.groupedVariables,
                group,
              )
            : waveVariables,
        );
      });

      return handleMaybePromiseMaybeAsyncIterable(
        () =>
          executeSubgraphRequest(
            batchFetch,
            executionContext,
            aliased?.document ?? batchFetch.document,
            variablesForFetch,
          ),
        (fetchResult: ExecutionResult) => {
          if (executionContext.tape) {
            // the plan has no context groups, so nothing was aliased per group
            const { data, errors } = addSubgraphResult(
              executionContext.tape,
              fetchResult,
            );
            if (errors?.length) {
              executionContext.errors.push(
                ...normalizeBatchFetchErrors(errors, batchContext, ranges),
              );
            }
            if (data === -1) {
              return;
            }
            for (const [aliasName, aliasContext] of byAlias) {
              mergeEntitiesFromTape(
                executionContext.tape,
                executionContext.tape.member(data, quotedKey(aliasName)),
                aliasContext,
                ranges.get(aliasName)!,
              );
            }
            return;
          }
          if (aliased) {
            fetchResult = unaliasContextResult(
              fetchResult,
              aliased.responseKeys,
              aliased.responseKeys.map((key) =>
                chunk.map(
                  (wave) =>
                    byAlias.get(key)?.groups[wave]?.representations.length ?? 0,
                ),
              ),
            );
          }

          if (fetchResult.errors?.length) {
            executionContext.errors.push(
              ...normalizeBatchFetchErrors(
                fetchResult.errors,
                batchContext,
                ranges,
              ),
            );
          }

          const responseData = fetchResult.data;
          if (!responseData || typeof responseData !== 'object') {
            return;
          }

          for (const [aliasName, aliasContext] of byAlias.entries()) {
            const aliasData = (responseData as Record<string, any>)[aliasName];
            if (!aliasData) {
              continue;
            }
            const outputRewrites = aliasContext.alias.alias.outputRewrites;
            if (outputRewrites?.length) {
              applyRewrites(
                aliasData,
                outputRewrites,
                executionContext.possibleTypes,
              );
            }
            if (Array.isArray(aliasData)) {
              mergeEntities(
                aliasData,
                aliasContext,
                ranges.get(aliasName)!,
                batchFetchNode.customScalarPaths?.children?.[aliasName],
              );
            }
          }
          return;
        },
        (error) =>
          handleSubgraphExecutionError(
            error,
            executionContext,
            batchFetchNode.serviceName,
          ),
      );
    }),
  );
}

function executeFlattenFetch(
  flattenFetch: FlattenFetch,
  executionContext: QueryPlanExecutionContext,
  collected: CollectedEntities,
): MaybePromise<any> {
  const { node: fetchNode, document, errorPath } = flattenFetch;
  const selectedVariables = selectFetchVariables(
    executionContext.variableValues,
    fetchNode.variableUsages,
  );

  const requests = splitContextGroups(
    collected.groups.flatMap((group, index) =>
      group.representations.length ? [index] : [],
    ),
    fetchNode.maxContextGroups,
    document,
    [...flattenFetch.target.context.names, 'representations'],
  );

  return waitAll(
    requests.map(({ groups: chunk, aliased }) => {
      const range: RepresentationRange = {
        start: collected.offsets[chunk[0]!]!,
        end: collected.offsets[chunk[chunk.length - 1]! + 1]!,
      };
      const variablesForFetch: Record<string, any> = { ...selectedVariables };
      chunk.forEach((groupIndex, group) => {
        const groupVariables = {
          ...collected.groups[groupIndex]!.variables,
          representations: collected.groups[groupIndex]!.representations,
        };
        Object.assign(
          variablesForFetch,
          aliased
            ? renameGroupVariables(
                groupVariables,
                aliased.groupedVariables,
                group,
              )
            : groupVariables,
        );
      });

      return handleMaybePromiseMaybeAsyncIterable(
        () =>
          executeSubgraphRequest(
            flattenFetch,
            executionContext,
            aliased?.document ?? document,
            variablesForFetch,
          ),
        (fetchResult: ExecutionResult) => {
          if (executionContext.tape) {
            const { data, errors } = addSubgraphResult(
              executionContext.tape,
              fetchResult,
            );
            if (errors?.length) {
              executionContext.errors.push(
                ...normalizeFetchErrors(errors, errorPath, {
                  collected,
                  range,
                }),
              );
            }
            if (data !== -1) {
              mergeEntitiesFromTape(
                executionContext.tape,
                executionContext.tape.member(data, ENTITIES_KEY),
                collected,
                range,
              );
            }
            return;
          }
          if (aliased) {
            const counts = chunk.map(
              (groupIndex) =>
                collected.groups[groupIndex]!.representations.length,
            );
            fetchResult = unaliasContextResult(
              fetchResult,
              aliased.responseKeys,
              aliased.responseKeys.map(() => counts),
            );
          }

          if (fetchResult.errors?.length) {
            executionContext.errors.push(
              ...normalizeFetchErrors(fetchResult.errors, errorPath, {
                collected,
                range,
              }),
            );
          }

          const responseData = fetchResult.data;
          if (fetchNode.outputRewrites && responseData) {
            applyRewrites(
              responseData,
              fetchNode.outputRewrites,
              executionContext.possibleTypes,
            );
          }

          const returnedEntities = responseData?._entities as
            EntityRepresentation[] | undefined;
          if (Array.isArray(returnedEntities)) {
            mergeEntities(
              returnedEntities,
              collected,
              range,
              fetchNode.customScalarPaths?.children?.['_entities'],
            );
          }
          return;
        },
        (error) =>
          handleSubgraphExecutionError(
            error,
            executionContext,
            fetchNode.serviceName,
            errorPath,
          ),
      );
    }),
  );
}

function executeSubgraphRequest(
  fetch: ScheduledFetch,
  executionContext: QueryPlanExecutionContext,
  document: DocumentNode,
  variables: Record<string, any> | undefined,
) {
  // the planner's operations are anonymous, name them after the client's like the default handler
  const operationName = getOperationASTFromRequest(
    executionContext.executionRequest,
  ).name?.value;
  const request: ExecutionRequest = {
    document: operationName
      ? getNamedDocument(document, operationName)
      : document,
    operationName,
    variables,
    operationType:
      (fetch.node.operationKind as OperationTypeNode | undefined) ??
      executionContext.operationType,
    extensions: executionContext.executionRequest.extensions,
    rootValue: executionContext.executionRequest.rootValue,
    context: executionContext.executionRequest.context,
    subgraphName: fetch.node.serviceName,
    info: executionContext.executionRequest.info,
    signal: executionContext.executionRequest.signal,
  };
  return executionContext.onSubgraphExecute(
    fetch.node.serviceName,
    // the tape reads the response bytes, there's no need to parse them
    executionContext.tape ? requestRawResponse(request) : request,
  );
}

function waitAll(values: MaybePromise<unknown>[]): MaybePromise<unknown> {
  const promises = values.filter(isPromise);
  if (promises.length === 0) {
    return;
  }
  if (promises.length === 1) {
    return promises[0];
  }
  return Promise.all(promises);
}

/**
 * Splits the context groups (or batch waves) of a fetch, in order, into requests of at most
 * `maxContextGroups` groups each, like the router does. A request with more than one group sends
 * the operation written out per group by {@link writeContextAliasedDocument}, one that can't be
 * written out goes as one request per group. Without `maxContextGroups` every group goes in one
 * request.
 */
function splitContextGroups(
  groups: number[],
  maxContextGroups: number | undefined,
  document: DocumentNode,
  groupVariables: string[],
): { groups: number[]; aliased: ContextAliasedDocument | null }[] {
  const size = Math.max(1, maxContextGroups ?? groups.length);
  const requests: {
    groups: number[];
    aliased: ContextAliasedDocument | null;
  }[] = [];
  for (let start = 0; start < groups.length; start += size) {
    const chunk = groups.slice(start, start + size);
    const aliased =
      chunk.length > 1
        ? writeContextAliasedDocument(document, groupVariables, chunk.length)
        : null;
    if (aliased || chunk.length === 1) {
      requests.push({ groups: chunk, aliased });
    } else {
      requests.push(
        ...chunk.map((group) => ({ groups: [group], aliased: null })),
      );
    }
  }
  return requests;
}

interface ContextAliasedDocument {
  document: DocumentNode;
  /** The original response key of every top-level field. */
  responseKeys: string[];
  /** The variables every group gets its own copy of. */
  groupedVariables: Set<string>;
}

/**
 * Writes the operation out for `groups` groups of contextual argument values, so that all
 * groups go in one request. Every group gets its own copy of the top-level fields, the
 * fragments and the `groupVariables`, with `_{group}` appended to their names.
 *
 * For two groups, `query($representations:[_Any!]! $c:ID){_entities(representations:$representations){...on T{f(a:$c)}}}`
 * becomes `query($representations_0:[_Any!]! $c_0:ID $representations_1:[_Any!]! $c_1:ID){_entities_0:_entities(representations:$representations_0){...on T{f(a:$c_0)}} _entities_1:_entities(representations:$representations_1){...on T{f(a:$c_1)}}}`.
 *
 * Returns `null` when the operation cannot be written out per group.
 */
function writeContextAliasedDocument(
  document: DocumentNode,
  groupVariables: string[],
  groups: number,
): ContextAliasedDocument | null {
  let operation: OperationDefinitionNode | undefined;
  const fragments: FragmentDefinitionNode[] = [];
  for (const definition of document.definitions) {
    if (
      definition.kind === Kind.OPERATION_DEFINITION &&
      definition.operation === OperationTypeNode.QUERY &&
      !operation
    ) {
      operation = definition;
    } else if (definition.kind === Kind.FRAGMENT_DEFINITION) {
      fragments.push(definition);
    } else {
      return null;
    }
  }
  // they'd apply to all groups at once, the planner never adds any
  if (!operation || operation.directives?.length) {
    return null;
  }

  const groupedVariables = new Set<string>();
  const sharedDefinitions: VariableDefinitionNode[] = [];
  const groupedDefinitions: VariableDefinitionNode[] = [];
  for (const definition of operation.variableDefinitions ?? []) {
    const name = definition.variable.name.value;
    if (groupVariables.includes(name)) {
      groupedVariables.add(name);
      groupedDefinitions.push(definition);
    } else {
      sharedDefinitions.push(definition);
    }
  }
  if (!groupedDefinitions.length) {
    return null;
  }
  // a shared `$c_1` next to a per-group `$c` would clash with the copy for group 1
  if (
    sharedDefinitions.some((definition) => {
      const split = splitGroup(definition.variable.name.value);
      return split && groupedVariables.has(split[0]);
    })
  ) {
    return null;
  }

  const fields: FieldNode[] = [];
  for (const selection of operation.selectionSet.selections) {
    if (selection.kind !== Kind.FIELD) {
      return null;
    }
    fields.push(selection);
  }
  const responseKeys = fields.map(
    (field) => field.alias?.value ?? field.name.value,
  );
  const fragmentNames = new Set(
    fragments.map((fragment) => fragment.name.value),
  );

  const variableDefinitions = [...sharedDefinitions];
  const selections: FieldNode[] = [];
  const groupFragments: FragmentDefinitionNode[] = [];
  for (let group = 0; group < groups; group++) {
    const suffix = (name: string) => `${name}_${group}`;
    const rename = <T extends ASTNode>(node: T): T =>
      visit(node, {
        Variable: (variable) =>
          groupedVariables.has(variable.name.value)
            ? {
                ...variable,
                name: { ...variable.name, value: suffix(variable.name.value) },
              }
            : undefined,
        FragmentSpread: (spread) =>
          fragmentNames.has(spread.name.value)
            ? {
                ...spread,
                name: { ...spread.name, value: suffix(spread.name.value) },
              }
            : undefined,
      });
    variableDefinitions.push(...groupedDefinitions.map(rename));
    fields.forEach((field, i) => {
      selections.push(
        rename({
          ...field,
          alias: { kind: Kind.NAME, value: suffix(responseKeys[i]!) },
        }),
      );
    });
    groupFragments.push(
      ...fragments.map((fragment) =>
        rename({
          ...fragment,
          name: { ...fragment.name, value: suffix(fragment.name.value) },
        }),
      ),
    );
  }

  return {
    document: {
      ...document,
      definitions: [
        {
          ...operation,
          variableDefinitions,
          selectionSet: { ...operation.selectionSet, selections },
        },
        ...groupFragments,
      ],
    },
    responseKeys,
    groupedVariables,
  };
}

/** Splits a name like `c_12` into `c` and `12`. */
function splitGroup(name: string): [string, number] | null {
  const match = /^(.+)_(\d+)$/.exec(name);
  return match ? [match[1]!, Number(match[2])] : null;
}

function renameGroupVariables(
  variables: Record<string, unknown>,
  groupedVariables: Set<string>,
  group: number,
): Record<string, unknown> {
  const renamed: Record<string, unknown> = Object.create(null);
  for (const [name, value] of Object.entries(variables)) {
    renamed[groupedVariables.has(name) ? `${name}_${group}` : name] = value;
  }
  return renamed;
}

/**
 * Turns the result of a request written by {@link writeContextAliasedDocument} back into the
 * result of the original operation. The entities of every group are concatenated under the
 * original response key, and error paths are pointed to them.
 *
 * `counts[key][group]` is the number of representations sent for the `key`-th response key in
 * `group`. The entities of a group are padded or cut to that, so the indexes of the following
 * groups stay stable.
 */
function unaliasContextResult(
  result: ExecutionResult,
  responseKeys: string[],
  counts: number[][],
): ExecutionResult {
  const groups = counts[0]?.length ?? 0;
  // where every group starts, plus where the last one ends
  const offsets = counts.map((keyCounts) => {
    const keyOffsets = [0];
    for (const count of keyCounts) {
      keyOffsets.push(keyOffsets[keyOffsets.length - 1]! + count);
    }
    return keyOffsets;
  });
  const parseResponseKey = (alias: unknown) => {
    const split = typeof alias === 'string' ? splitGroup(alias) : null;
    const key = split ? responseKeys.indexOf(split[0]) : -1;
    return split && key !== -1 && split[1] < groups
      ? { key, group: split[1] }
      : null;
  };

  let data = result.data;
  if (data && typeof data === 'object') {
    // every group has its own range in the merged list, so the aliases can come back in any
    // order. a missing group or entity stays null, extra entities are dropped
    const merged = offsets.map((keyOffsets) =>
      new Array(keyOffsets[groups]).fill(null),
    );
    for (const [alias, value] of Object.entries(data)) {
      const parsed = parseResponseKey(alias);
      if (!parsed || !Array.isArray(value)) {
        continue;
      }
      const start = offsets[parsed.key]![parsed.group]!;
      const end = offsets[parsed.key]![parsed.group + 1]!;
      for (let i = 0; i < value.length && start + i < end; i++) {
        merged[parsed.key]![start + i] = value[i];
      }
    }
    data = Object.fromEntries(
      responseKeys.map((key, index) => [key, merged[index]]),
    );
  }

  const errors = result.errors?.flatMap((error) => {
    const parsed = parseResponseKey(error.path?.[0]);
    if (!parsed) {
      return [error];
    }
    const key = responseKeys[parsed.key]!;
    const start = offsets[parsed.key]![parsed.group]!;
    const end = offsets[parsed.key]![parsed.group + 1]!;
    const index = error.path![1];
    if (index === undefined) {
      // the whole aliased field failed, so did every entity of its group, but not the others
      if (start === end) {
        return [relocatedError(error, undefined)];
      }
      return Array.from({ length: end - start }, (_, i) =>
        relocatedError(error, [key, start + i]),
      );
    }
    if (typeof index !== 'number') {
      return [relocatedError(error, [key, ...error.path!.slice(1)])];
    }
    if (start + index >= end) {
      // an entity that wasn't asked for, there's nothing to point to
      return [relocatedError(error, undefined)];
    }
    return [
      relocatedError(error, [key, start + index, ...error.path!.slice(2)]),
    ];
  });

  return { ...result, data, errors };
}

function executeRootFetch(
  rootFetch: RootFetch | FlattenFetch,
  executionContext: QueryPlanExecutionContext,
): MaybePromise<any> {
  return handleMaybePromiseMaybeAsyncIterable(
    () =>
      executeSubgraphRequest(
        rootFetch,
        executionContext,
        rootFetch.document,
        selectFetchVariables(
          executionContext.variableValues,
          rootFetch.node.variableUsages,
        ),
      ),
    (fetchResult: ExecutionResult) =>
      mergeRootFetchResult(rootFetch, executionContext, fetchResult),
    (error) =>
      handleSubgraphExecutionError(
        error,
        executionContext,
        rootFetch.node.serviceName,
        rootFetch.errorPath,
      ),
  );
}

/**
 * Merges the result of a root fetch into the data. The data of a root type re-entry, a flattened
 * fetch without requires, is merged into every object its flatten path reaches instead.
 */
function mergeRootFetchResult(
  rootFetch: RootFetch | FlattenFetch,
  executionContext: QueryPlanExecutionContext,
  fetchResult: ExecutionResult,
) {
  if (executionContext.tape) {
    // only root fetches of a query run on the tape, the root re-entries don't
    const { data, errors } = addSubgraphResult(
      executionContext.tape,
      fetchResult,
    );
    if (errors?.length) {
      executionContext.errors.push(
        ...normalizeFetchErrors(errors, rootFetch.errorPath),
      );
    }
    if (data !== -1) {
      executionContext.tape.link(executionContext.tapeRoot!, data);
    }
    return;
  }
  if (fetchResult.errors?.length) {
    executionContext.errors.push(
      ...normalizeFetchErrors(fetchResult.errors, rootFetch.errorPath),
    );
  }
  const responseData = fetchResult.data;
  if (!responseData) {
    return;
  }
  if (rootFetch.node.outputRewrites) {
    applyRewrites(
      responseData,
      rootFetch.node.outputRewrites,
      executionContext.possibleTypes,
    );
  }
  if (rootFetch.kind === 'Fetch') {
    deepMerge(
      executionContext.data,
      responseData,
      rootFetch.node.customScalarPaths,
    );
    return;
  }
  const targets: object[] = [];
  traverseFlattenPath(
    executionContext.data,
    rootFetch.target.paths[0]!,
    0,
    executionContext.possibleTypes,
    [],
    [],
    (value) => {
      for (const target of Array.isArray(value) ? value : [value]) {
        if (target != null && typeof target === 'object') {
          targets.push(target);
        }
      }
    },
  );
  targets.forEach((target, index) => {
    // every target gets its own copy like in the router, the merge would otherwise share objects
    // between them and a later fetch merging into one would change the others
    deepMerge(
      target,
      index === targets.length - 1
        ? responseData
        : structuredClone(responseData),
      rootFetch.node.customScalarPaths,
    );
  });
}

function handleSubgraphExecutionError(
  error: Error,
  executionContext: QueryPlanExecutionContext,
  serviceName: string,
  path?: (string | number)[],
) {
  let graphQLError: GraphQLError;
  if (error instanceof GraphQLError) {
    graphQLError =
      error.path || !path?.length ? error : relocatedError(error, path);
  } else {
    graphQLError = new GraphQLError(error.message, {
      originalError: error,
      extensions: {
        code: 'DOWNSTREAM_SERVICE_ERROR',
        serviceName,
      },
      path,
    });
  }
  executionContext.errors.push(graphQLError);
}

function selectFetchVariables(
  variableValues: Record<string, any> | undefined,
  variableUsages: string[] | undefined,
): Record<string, any> | undefined {
  if (!variableValues || !variableUsages || variableUsages.length === 0) {
    return undefined;
  }
  const selected: Record<string, any> = Object.create(null);
  let hasValue = false;
  for (const variableName of variableUsages) {
    if (Object.prototype.hasOwnProperty.call(variableValues, variableName)) {
      selected[variableName] = variableValues[variableName];
      hasValue = true;
    }
  }
  return hasValue ? selected : undefined;
}

/**
 * Points the errors of a fetch to where they belong in the response. Errors of an entity fetch
 * go to the entities they are about, and the ones without a path go to `fallbackPath`.
 */
function normalizeFetchErrors(
  errors: readonly GraphQLError[],
  fallbackPath: (string | number)[],
  entities?: {
    collected: CollectedEntities;
    /** The representations the failed request sent */
    range: RepresentationRange;
  },
): GraphQLError[] {
  if (!entities) {
    return errors.map((error) =>
      error.path || !fallbackPath.length
        ? error
        : relocatedError(error, fallbackPath),
    );
  }

  const { collected, range } = entities;
  const relocated: GraphQLError[] = [];
  let byIndex: ReturnType<typeof getEntityPositionsByIndex> | undefined;

  for (const error of errors) {
    const errorPath = error.path;
    if (errorPath) {
      const entityIndexPosition = errorPath.indexOf('_entities');
      if (
        entityIndexPosition !== -1 &&
        entityIndexPosition === errorPath.length - 1
      ) {
        // the whole _entities field failed, so every entity in the fetch failed
        relocateToEntities(error, collected, range, relocated);
        continue;
      }
      if (entityIndexPosition !== -1) {
        const dedupIndex = errorPath[entityIndexPosition + 1];
        if (
          typeof dedupIndex === 'number' &&
          range.start + dedupIndex < range.end
        ) {
          byIndex ??= getEntityPositionsByIndex(collected);
          const mappedPaths = getRepresentationPaths(
            collected,
            byIndex,
            range.start + dedupIndex,
          );
          if (mappedPaths && mappedPaths.length) {
            const tail = errorPath.slice(entityIndexPosition + 2);
            for (const mappedPath of mappedPaths) {
              relocated.push(relocatedError(error, [...mappedPath, ...tail]));
            }
            continue;
          }
        }
      }
    }

    if (fallbackPath.length) {
      relocated.push(relocatedError(error, fallbackPath));
    } else {
      relocated.push(error);
    }
  }

  return relocated;
}

/**
 * Merges `source` into `target` in place, like the router does, and returns the merged value.
 * Objects merge field by field, lists item by item, a `null` keeps what is there and anything
 * else replaces it. A custom scalar, at a terminal of `customScalarPaths`, is opaque and is
 * replaced as a whole.
 */
function deepMerge(
  target: any,
  source: any,
  customScalarPaths: CustomScalarPaths | undefined,
): any {
  if (source == null || target === source) {
    return target ?? source;
  }
  if (
    customScalarPaths?.terminal ||
    target == null ||
    typeof target !== 'object' ||
    typeof source !== 'object' ||
    Array.isArray(target) !== Array.isArray(source)
  ) {
    return source;
  }
  if (Array.isArray(target)) {
    const length = Math.min(target.length, source.length);
    for (let i = 0; i < length; i++) {
      target[i] = deepMerge(target[i], source[i], customScalarPaths);
    }
    return target;
  }
  for (const key in source) {
    // assigning it would replace the prototype of the target
    if (key === '__proto__') {
      continue;
    }
    target[key] = Object.hasOwn(target, key)
      ? deepMerge(target[key], source[key], customScalarPaths?.children?.[key])
      : source[key];
  }
  return target;
}

/**
 * Applies the rewrites to `value` in place. A rewrite whose path goes through a parent only
 * says where a context value comes from, it leaves the data as it is.
 */
function applyRewrites(
  value: unknown,
  rewrites: FetchRewrite[],
  possibleTypes: PossibleTypes,
) {
  for (const rewrite of rewrites) {
    if ('KeyRenamer' in rewrite) {
      applyRewrite(
        value,
        rewrite.KeyRenamer.path,
        0,
        possibleTypes,
        (object, key) => {
          const renameKeyTo = rewrite.KeyRenamer.renameKeyTo;
          if (key !== renameKeyTo) {
            object[renameKeyTo] = object[key];
            delete object[key];
          }
        },
      );
    } else if ('ValueSetter' in rewrite) {
      applyRewrite(
        value,
        rewrite.ValueSetter.path,
        0,
        possibleTypes,
        (object, key) => {
          object[key] = rewrite.ValueSetter.setValueTo;
        },
      );
    } else {
      throw new Error(
        `Unsupported fetch node rewrite: ${JSON.stringify(rewrite)}`,
      );
    }
  }
}

/**
 * Calls `apply` with every object and key at the end of `path` in `value`, going through lists.
 * An object without `__typename` satisfies any type condition.
 */
function applyRewrite(
  value: unknown,
  path: FetchNodePathSegment[],
  index: number,
  possibleTypes: PossibleTypes,
  apply: (object: Record<string, unknown>, key: string) => void,
) {
  if (Array.isArray(value)) {
    for (const item of value) {
      applyRewrite(item, path, index, possibleTypes, apply);
    }
    return;
  }
  const segment = path[index];
  if (
    value == null ||
    typeof value !== 'object' ||
    !segment ||
    segment === 'Parent'
  ) {
    return;
  }
  const object = value as Record<string, unknown>;
  if ('TypenameEquals' in segment) {
    const typename = object['__typename'];
    if (
      typeof typename !== 'string' ||
      segment.TypenameEquals.some((typeCondition) =>
        satisfiesTypeCondition(possibleTypes, typename, typeCondition),
      )
    ) {
      applyRewrite(object, path, index + 1, possibleTypes, apply);
    }
    return;
  }
  if (!Object.hasOwn(object, segment.Key)) {
    return;
  }
  if (index === path.length - 1) {
    apply(object, segment.Key);
  } else {
    applyRewrite(object[segment.Key], path, index + 1, possibleTypes, apply);
  }
}

const getDocumentNodeOfFetchingNode = memoize1(
  function getDocumentNodeOfFetchNode(
    fetchingNode: FetchNode | BatchFetchNode,
  ): DocumentNode {
    const doc = parse(fetchingNode.operation, { noLocation: true });
    // Set this so that `getDocumentString` picks it up from cache
    documentStringMap.set(doc, fetchingNode.operation);
    return doc;
  },
);

const namedDocuments = new WeakMap<DocumentNode, Map<string, DocumentNode>>();

/**
 * The document with its operation named `operationName`, made once per document and name. Its
 * string is printed and cached by `getDocumentString` on first use.
 */
function getNamedDocument(
  document: DocumentNode,
  operationName: string,
): DocumentNode {
  let byName = namedDocuments.get(document);
  if (!byName) {
    byName = new Map();
    namedDocuments.set(document, byName);
  }
  let named = byName.get(operationName);
  if (!named) {
    named = {
      ...document,
      definitions: document.definitions.map((definition) =>
        definition.kind === Kind.OPERATION_DEFINITION
          ? { ...definition, name: { kind: Kind.NAME, value: operationName } }
          : definition,
      ),
    };
    byName.set(operationName, named);
  }
  return named;
}

/** The response key of the first root field of the fetch, where errors without a path go. */
function getDefaultErrorPath(fetchNode: FetchNode): (string | number)[] {
  const rootSelection = getOperationASTFromDocument(
    getDocumentNodeOfFetchingNode(fetchNode),
  )?.selectionSet.selections.find((selection) => selection.kind === Kind.FIELD);
  return rootSelection
    ? [rootSelection.alias?.value ?? rootSelection.name.value]
    : [];
}

function stableStringify(value: unknown): string {
  if (value == null) {
    return 'null';
  }
  if (value === true) {
    return 'true';
  }
  if (value === false) {
    return 'false';
  }
  const type = typeof value;
  if (type === 'number') {
    return value.toString();
  }
  if (type === 'bigint') {
    return value.toString();
  }
  if (type === 'string') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }
  if (type === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, entryValue]) => entryValue !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(
        ([key, entryValue]) =>
          `${stableStringify(key)}:${stableStringify(entryValue)}`,
      );
    return `{${entries.join(',')}}`;
  }
  return 'null';
}

/**
 * The type of the value of `fieldName` on `typeName`, for a value without `__typename`.
 */
function getFieldTypeName(
  { supergraphSchema }: QueryPlanExecutionContext,
  typeName: string,
  fieldName: string,
): string {
  const type = supergraphSchema.getType(typeName);
  const field =
    isObjectType(type) || isInterfaceType(type)
      ? type.getFields()[fieldName]
      : undefined;
  if (!field) {
    throw new Error(`Field not found: ${fieldName} on ${typeName}`);
  }
  return getNamedType(field.type).name;
}

/** A field of the projection with what projecting it needs worked out once per plan. */
interface ProjectedField extends ProjectionField {
  responseKey: string;
  /** Whether `Object.prototype` has the response key, so reading it needs an own check. */
  inheritedKey: boolean;
  /** `"responseKey"` as bytes, to look for in a subgraph's response, see {@link ResponseTape}. */
  quotedResponseKey: TapeKey;
  /** `,"responseKey":` as bytes, to write in the response, without the comma for the first field. */
  responseKeyPrefix: Uint8Array;
  selections?: ProjectedField[];
  /**
   * Whether projecting the selections needs the type name of the object: a field has a type
   * condition, is `__typename` or has a condition, or a selection below needs it, since an object
   * without `__typename` gets its type from its parent's.
   */
  selectionsNeedTypename: boolean;
}

function prepareProjectedFields(fields: ProjectionField[]): ProjectedField[] {
  return fields.map((field) => {
    const responseKey = field.alias ?? field.name;
    const projectedSelections = field.selections
      ? prepareProjectedFields(field.selections)
      : undefined;
    return {
      ...field,
      responseKey,
      inheritedKey: responseKey in Object.prototype,
      quotedResponseKey: quotedKey(responseKey),
      responseKeyPrefix: textEncoder.encode(
        ',' + JSON.stringify(responseKey) + ':',
      ),
      // compile nested fields too so each response key is resolved once per plan
      selections: projectedSelections,
      selectionsNeedTypename:
        projectedSelections?.some(
          (selection) =>
            selection.parentTypes ||
            selection.typename ||
            selection.condition ||
            selection.selectionsNeedTypename,
        ) ?? false,
    };
  });
}

/** The keys of the fields, to resolve them in a merged object at once. */
const fieldKeys = memoize1(function fieldKeys(fields: ProjectedField[]) {
  return fields.map((field) => field.quotedResponseKey);
});

const getProjectedFields = memoize1(function getProjectedFields(
  projection: QueryPlan['projection'],
): ProjectedField[] {
  return prepareProjectedFields(projection.fields);
});

/**
 * Shapes `object`, of type `typeName`, into the response as the plan's projection says, see
 * `ResponseProjection` of the query planner for the rules. Returns `null` when a `null` in a
 * non-null field makes the object `null`.
 */
function projectObject(
  object: Record<string, unknown>,
  fields: ProjectedField[],
  typeName: string,
  executionContext: QueryPlanExecutionContext,
  /** The path to `object` for errors, `null` when not tracked. */
  path: (string | number)[] | null,
): Record<string, unknown> | null {
  // plain objects let V8 use fast properties when building and stringifying the response
  const result: Record<string, unknown> = {};
  for (let i = 0; i < fields.length; i++) {
    const field = fields[i]!;
    if (field.parentTypes && !field.parentTypes.includes(typeName)) {
      continue;
    }
    const responseKey = field.responseKey;
    // only a key `Object.prototype` has can be read from it, like `constructor`
    const value =
      field.inheritedKey && !Object.hasOwn(object, responseKey)
        ? undefined
        : object[responseKey];
    const failure =
      field.condition &&
      evaluateCondition(
        field.condition,
        field,
        typeName,
        value,
        executionContext,
      );
    if (failure === 'skip') {
      continue;
    }
    let projected: unknown;
    if (failure) {
      // the router adds a "Value is not a valid enum value" error for an invalid enum value,
      // the federation audit expects none
      projected = null;
    } else if (field.typename) {
      projected = typeName;
    } else if (value === undefined) {
      projected = null;
      if (field.nonNull && !path) {
        executionContext.missedNonNullField = true;
      } else if (field.nonNull && path) {
        const fieldPath = [...path, responseKey];
        // an upstream error (like a failed entity lookup) already explains the missing value
        const explained = executionContext.errors.some(
          (error) =>
            error.path &&
            error.path.length <= fieldPath.length &&
            error.path.every((segment, i) => segment === fieldPath[i]),
        );
        if (!explained) {
          executionContext.errors.push(
            new GraphQLError(
              `Cannot return null for non-nullable field ${typeName}.${field.name}.`,
              { path: fieldPath },
            ),
          );
        }
      }
    } else {
      path?.push(responseKey);
      projected = projectValue(
        value,
        field,
        typeName,
        0,
        executionContext,
        path,
      );
      path?.pop();
    }
    // a `null` in a non-null field makes the parent `null`
    if (projected === null && field.nonNull) {
      return null;
    }
    if (responseKey === '__proto__') {
      // response keys come from client-controlled aliases, so define `__proto__` as an own field
      // to avoid writing through the prototype setter
      Object.defineProperty(result, responseKey, {
        value: projected,
        enumerable: true,
        writable: true,
        configurable: true,
      });
    } else {
      result[responseKey] = projected;
    }
  }
  return result;
}

/**
 * Projects the value of `field`, or an item of it at list level `depth`.
 */
function projectValue(
  value: unknown,
  field: ProjectedField,
  parentTypeName: string,
  depth: number,
  executionContext: QueryPlanExecutionContext,
  path: (string | number)[] | null,
): unknown {
  if (value == null) {
    return null;
  }
  if (Array.isArray(value)) {
    const itemNonNull = field.itemNonNull?.[depth];
    const items = new Array(value.length);
    for (let i = 0; i < value.length; i++) {
      path?.push(i);
      const item = projectValue(
        value[i],
        field,
        parentTypeName,
        depth + 1,
        executionContext,
        path,
      );
      path?.pop();
      // a `null` in a list of non-null items makes the list `null`
      if (item === null && itemNonNull) {
        return null;
      }
      items[i] = item;
    }
    return items;
  }
  // a field without selections keeps its value, like an object of a custom scalar
  if (!field.selections || typeof value !== 'object') {
    return value;
  }
  const object = value as Record<string, unknown>;
  return projectObject(
    object,
    field.selections,
    typeof object['__typename'] === 'string'
      ? object['__typename']
      : getFieldTypeName(executionContext, parentTypeName, field.name),
    executionContext,
    path,
  );
}

/**
 * Evaluates a projection condition of `field`. Returns how it fails: `skip` leaves the field out,
 * `null` makes it `null`. Returns `undefined` when it holds.
 */
function evaluateCondition(
  condition: ProjectionCondition,
  field: ProjectionField,
  parentTypeName: string,
  value: unknown,
  executionContext: QueryPlanExecutionContext,
): 'skip' | 'null' | undefined {
  const evaluate = (
    condition: ProjectionCondition,
  ): 'skip' | 'null' | undefined => {
    if ('include' in condition) {
      return executionContext.variableValues?.[condition.include] === true
        ? undefined
        : 'skip';
    }
    if ('skip' in condition) {
      return executionContext.variableValues?.[condition.skip] === true
        ? 'skip'
        : undefined;
    }
    if ('parentType' in condition) {
      return condition.parentType.includes(parentTypeName) ? undefined : 'skip';
    }
    if ('fieldType' in condition) {
      const typename = (value as Record<string, unknown> | null)?.[
        '__typename'
      ];
      const fieldTypeName = field.typename
        ? 'String'
        : typeof typename === 'string'
          ? typename
          : getFieldTypeName(executionContext, parentTypeName, field.name);
      return condition.fieldType.includes(fieldTypeName) ? undefined : 'null';
    }
    if ('enumValues' in condition) {
      return typeof value !== 'string' || condition.enumValues.includes(value)
        ? undefined
        : 'null';
    }
    if ('and' in condition) {
      return evaluate(condition.and[0]) ?? evaluate(condition.and[1]);
    }
    // fails like the right one when neither holds
    return evaluate(condition.or[0]) && evaluate(condition.or[1]);
  };
  return evaluate(condition);
}

/**
 * This helper function projects the entity data based on the selections in the requires of Fetch Node,
 * so only the required data is sent to the subgraph. Returns `null` when the entity can't be sent.
 *
 * `typeKeys` are the top-level fields of each resolvable key the entity's type has in the subgraph
 * the representation goes to. When they're known, an entity without a complete key is left out,
 * and a field it misses, like a `@requires` field whose subgraph returned `null` for the entity, is
 * sent as `null`. When they aren't, a field the entity misses is left out of the representation.
 */
function projectRequires(
  requiresSelections: RequiresSelection[],
  entity: EntityRepresentation,
  possibleTypes: PossibleTypes,
  typeKeys: string[][] | undefined,
): EntityRepresentation | null {
  // the representation is built in place, `__typename` first
  const applied = applyRequires(
    requiresSelections,
    entity,
    possibleTypes,
    !!typeKeys,
    {
      result: { __typename: entity.__typename },
      typename: false,
      missingField: false,
      found: new Set(),
    },
  );
  if (
    typeKeys &&
    !typeKeys.some((key) => key.every((field) => applied.found.has(field)))
  ) {
    return null;
  }
  // only an entity found by its `__typename` alone is sent with nothing else, without keys for
  // its type the subgraph is trusted to find it like that
  if (
    Object.keys(applied.result).length === 1 &&
    (!applied.typename ||
      applied.missingField ||
      (typeKeys && !typeKeys.some((key) => !key.length)))
  ) {
    return null;
  }
  return applied.result as EntityRepresentation;
}

/**
 * Projects a value inside a representation. An object that misses a selected field is `null`,
 * and so is a list item with nothing to send, to keep its place. Returns `undefined` when there
 * is nothing to send.
 */
function projectRequiresValue(
  requiresSelections: RequiresSelection[] | undefined,
  value: unknown,
  possibleTypes: PossibleTypes,
): unknown {
  if (Array.isArray(value)) {
    return value.map(
      (item) =>
        projectRequiresValue(requiresSelections, item, possibleTypes) ?? null,
    );
  }
  // an object without selections is a scalar, like JSON
  if (
    value == null ||
    typeof value !== 'object' ||
    !requiresSelections?.length
  ) {
    return value;
  }
  const object = value as Record<string, unknown>;
  const applied = applyRequires(
    requiresSelections,
    object,
    possibleTypes,
    false,
  );
  if (applied.missingField) {
    return null;
  }
  const typename = applied.typename ? object['__typename'] : undefined;
  if (typename == null) {
    return Object.keys(applied.result).length ? applied.result : undefined;
  }
  return { __typename: typename, ...applied.result };
}

/** What the requires selections that apply to an object found in it. */
interface AppliedRequires {
  /** The projected fields, including any type name supplied by the caller. */
  result: Record<string, unknown>;
  /** Whether `__typename` is selected. */
  typename: boolean;
  /** Whether a selected field isn't in the object. */
  missingField: boolean;
  /** The response keys whose field was in the object, `null` included. */
  found: Set<string>;
}

/**
 * Projects the fields of `object` that `requiresSelections` select, following the inline
 * fragments its type satisfies. With `keysKnown`, a field the object misses is `null`.
 */
function applyRequires(
  requiresSelections: RequiresSelection[],
  object: Record<string, unknown>,
  possibleTypes: PossibleTypes,
  keysKnown: boolean,
  applied: AppliedRequires = {
    result: {},
    typename: false,
    missingField: false,
    found: new Set(),
  },
): AppliedRequires {
  for (const requiresSelection of requiresSelections) {
    if (requiresSelection.kind === 'InlineFragment') {
      const typeCondition = requiresSelection.typeCondition;
      const typename =
        typeof object['__typename'] === 'string'
          ? object['__typename']
          : typeCondition;
      // like the router, both directions count for requires
      if (
        satisfiesTypeCondition(possibleTypes, typename, typeCondition) ||
        satisfiesTypeCondition(possibleTypes, typeCondition, typename)
      ) {
        applyRequires(
          requiresSelection.selections,
          object,
          possibleTypes,
          keysKnown,
          applied,
        );
      }
      continue;
    }
    if (requiresSelection.kind !== 'Field') {
      continue;
    }
    const responseKey = requiresSelection.alias ?? requiresSelection.name;
    if (responseKey === '__typename') {
      applied.typename = true;
      continue;
    }
    // only where the fetch wrote it, with `price: _internal_qp_alias_0` whatever sits under
    // `price` is some other field, like the client's own `price(currency: USD)`
    let original = object[requiresSelection.name];
    if (original === undefined) {
      if (!keysKnown) {
        applied.missingField = true;
        continue;
      }
      // a `@requires` field whose subgraph returned `null` for the entity, the subgraph still
      // finds the entity by its complete key
      original = null;
    } else {
      applied.found.add(responseKey);
    }
    const projected = projectRequiresValue(
      requiresSelection.selections,
      original,
      possibleTypes,
    );
    if (projected === undefined) {
      continue;
    }
    const previous = applied.result[responseKey];
    applied.result[responseKey] =
      previous != null && projected != null
        ? deepMerge(previous, projected, undefined)
        : projected;
  }
  return applied;
}

// a supported query runs on a response tape so the response can be written from the
// subgraphs' bytes. other plans run on parsed objects.

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();
const EMPTY_OBJECT = textEncoder.encode('{}');
const DATA_KEY = quotedKey('data');
const ERRORS_KEY = quotedKey('errors');
const ENTITIES_KEY = quotedKey('_entities');
const TYPENAME_KEY = quotedKey('__typename');

/** Whether the plan only uses what the tape supports. */
const supportsResponseTape = memoize1(function supportsResponseTape(
  queryPlan: QueryPlan,
): boolean {
  const schedule = getPlanSchedule(queryPlan);
  if (schedule.subscription) {
    return false;
  }
  const plainNode = (node: FetchNode | BatchFetchNode) =>
    !(node as { entityReuse?: unknown }).entityReuse &&
    (node.operationKind ?? 'query') === 'query';
  const plainTarget = (target: EntityTarget) =>
    !target.inputRewrites?.length &&
    !target.context.names.length &&
    !target.reuse;
  // the tape writes a custom scalar as its bytes, one value, but two fetches bringing the same
  // custom scalar would merge its objects on the tape where `deepMerge` replaces it. The
  // response key paths of the custom scalars of every fetch so far, to find such a plan
  const customScalars = new Set<string>();
  const ownCustomScalars = (
    paths: CustomScalarPaths | undefined,
    path: string,
  ): boolean => {
    if (!paths) {
      return true;
    }
    if (paths.terminal) {
      if (customScalars.has(path)) {
        return false;
      }
      customScalars.add(path);
      return true;
    }
    for (const key in paths.children) {
      if (!ownCustomScalars(paths.children[key], path + '.' + key)) {
        return false;
      }
    }
    return true;
  };
  const ownTargetCustomScalars = (
    target: EntityTarget,
    paths: CustomScalarPaths | undefined,
  ) =>
    !paths ||
    target.paths.every((flattenPath) =>
      ownCustomScalars(
        paths,
        flattenPath
          .map((segment) =>
            segment.kind === 'Field' ? '.' + segment.name : '',
          )
          .join(''),
      ),
    );
  for (const fetch of schedule.fetches) {
    if (!plainNode(fetch.node)) {
      return false;
    }
    const scalarPaths = fetch.node.customScalarPaths;
    if (fetch.kind === 'Fetch') {
      if (
        fetch.node.outputRewrites?.length ||
        !ownCustomScalars(scalarPaths, '')
      ) {
        return false;
      }
    } else if (fetch.kind === 'Flatten') {
      // a root type re-entry merges into every object it reaches
      if (
        !fetch.node.requires ||
        fetch.node.outputRewrites?.length ||
        !plainTarget(fetch.target) ||
        !ownTargetCustomScalars(
          fetch.target,
          scalarPaths?.children?.['_entities'],
        )
      ) {
        return false;
      }
    } else if (
      fetch.aliases.some(
        (alias) =>
          alias.alias.outputRewrites?.length ||
          !plainTarget(alias) ||
          !ownTargetCustomScalars(
            alias,
            scalarPaths?.children?.[alias.alias.alias],
          ),
      )
    ) {
      return false;
    }
  }
  // the conditions that read the value would need it parsed
  const plainCondition = (condition: ProjectionCondition): boolean =>
    'and' in condition
      ? condition.and.every(plainCondition)
      : 'or' in condition
        ? condition.or.every(plainCondition)
        : 'include' in condition ||
          'skip' in condition ||
          'parentType' in condition;
  const plainFields = (fields: ProjectionField[]): boolean =>
    fields.every(
      (field) =>
        (!field.condition || plainCondition(field.condition)) &&
        (!field.selections || plainFields(field.selections)),
    );
  return plainFields(queryPlan.projection.fields);
});

/**
 * Adds a subgraph's result to the tape: its response bytes when they're there, or its data
 * written as JSON when something parsed it already. Returns the tape index of its data, -1 for
 * none, and its errors. The errors are only parsed when the body has some.
 */
function addSubgraphResult(
  tape: ResponseTape,
  result: ExecutionResult,
): { data: number; errors: readonly GraphQLError[] | undefined } {
  const bytes = getRawResponseBytes(result);
  if (bytes) {
    const top = tape.add(bytes, isSharedRawResponse(result));
    if (top !== -1 && tape.kind(top) === K_OBJ) {
      const data = tape.member(top, DATA_KEY);
      if (data !== -1 && tape.kind(data) === K_OBJ) {
        const errors = tape.member(top, ERRORS_KEY);
        return {
          data,
          errors:
            errors !== -1 && !tape.isNull(errors) ? result.errors : undefined,
        };
      }
    }
    // no data, or not what the tape can read: the parsed result tells, like the http executor
    // would, with its errors for an empty or broken response
  }
  const data = result.data;
  return {
    data:
      data != null && typeof data === 'object'
        ? tape.add(textEncoder.encode(JSON.stringify(data)))
        : -1,
    errors: result.errors,
  };
}

/** Whether `typename` satisfies one of the type conditions, without a callback, see {@link traverseTape}. */
function satisfiesSomeTypeCondition(
  possibleTypes: PossibleTypes,
  typename: string,
  typeConditions: string[],
): boolean {
  for (let i = 0; i < typeConditions.length; i++) {
    if (satisfiesTypeCondition(possibleTypes, typename, typeConditions[i]!)) {
      return true;
    }
  }
  return false;
}

/**
 * Like {@link traverseFlattenPath}, over the tape: calls `callback` with every value at the path,
 * from `index` on, and its path.
 */
function traverseTape(
  tape: ResponseTape,
  current: number,
  flattenPath: NormalizedFlattenNodePathSegment[],
  index: number,
  possibleTypes: PossibleTypes,
  path: (string | number)[],
  callback: (value: number, path: (string | number)[]) => void,
): void {
  if (current === -1 || tape.isNull(current)) {
    return;
  }
  const segment = flattenPath[index];
  if (!segment) {
    callback(current, path);
    return;
  }
  // loops without callbacks, a callback capturing its locals costs every call a context
  const kind = tape.kind(current);
  if (kind === K_ARR && segment.kind !== 'List') {
    const merged = tape.isMerged(current);
    for (
      let k = tape.firstItem(current), i = 0;
      k !== -1;
      k = tape.nextItem(current, k), i++
    ) {
      traverseTape(
        tape,
        merged ? tape.itemOf(current, i) : k,
        flattenPath,
        index,
        possibleTypes,
        path,
        callback,
      );
    }
    return;
  }
  switch (segment.kind) {
    case 'Field': {
      if (kind !== K_OBJ) {
        return;
      }
      path.push(segment.name);
      traverseTape(
        tape,
        tape.memberOf(current, segment.key),
        flattenPath,
        index + 1,
        possibleTypes,
        path,
        callback,
      );
      path.pop();
      return;
    }
    case 'List': {
      if (kind !== K_ARR) {
        return;
      }
      const merged = tape.isMerged(current);
      for (
        let k = tape.firstItem(current), i = 0;
        k !== -1;
        k = tape.nextItem(current, k), i++
      ) {
        path.push(i);
        traverseTape(
          tape,
          merged ? tape.itemOf(current, i) : k,
          flattenPath,
          index + 1,
          possibleTypes,
          path,
          callback,
        );
        path.pop();
      }
      return;
    }
    case 'Cast': {
      if (kind !== K_OBJ) {
        return;
      }
      // an object without `__typename` satisfies any type condition
      const typename = tape.typename(tape.memberOf(current, TYPENAME_KEY));
      if (
        typename === undefined ||
        satisfiesSomeTypeCondition(
          possibleTypes,
          typename,
          segment.typeCondition,
        )
      ) {
        traverseTape(
          tape,
          current,
          flattenPath,
          index + 1,
          possibleTypes,
          path,
          callback,
        );
      }
    }
  }
}

/**
 * The fields of the entity that the requires select, read from the tape, for
 * {@link projectRequires} to make the representation of.
 */
function readRequiredFields(
  tape: ResponseTape,
  entity: number,
  requires: RequiresSelection[],
  out: Record<string, unknown>,
): Record<string, unknown> {
  for (const selection of requires) {
    if (selection.kind === 'InlineFragment') {
      readRequiredFields(tape, entity, selection.selections, out);
      continue;
    }
    if (selection.kind !== 'Field' || Object.hasOwn(out, selection.name)) {
      continue;
    }
    const value = tape.memberOf(entity, quotedKey(selection.name));
    if (value !== -1) {
      out[selection.name] = tape.read(value);
    }
  }
  return out;
}

const appliesTo = (
  typeCondition: string | undefined,
  typename: string,
  possibleTypes: PossibleTypes,
) =>
  // like `applyRequires`, both directions count
  typeCondition === undefined ||
  satisfiesTypeCondition(possibleTypes, typename, typeCondition) ||
  satisfiesTypeCondition(possibleTypes, typeCondition, typename);

/**
 * Like {@link getEntityKey}, a hash of the bytes of the typename and the fields, without making a
 * string of them. The typename and the field values it read are left in `values`, for
 * {@link sameKey} to confirm a match with. `undefined` when a field is an object.
 */
function hashEntityKey(
  tape: ResponseTape,
  entity: number,
  typenameNode: number,
  typename: string,
  flat: FlatRequires,
  possibleTypes: PossibleTypes,
  values: number[],
): number | undefined {
  // written over, `length = 0` would drop its memory and every entity would grow it again
  let length = 0;
  values[length++] = typenameNode;
  let hash = tape.hashBytes(typenameNode, 0x811c9dc5);
  for (const { typeCondition, quotedNames } of flat) {
    if (!appliesTo(typeCondition, typename, possibleTypes)) {
      continue;
    }
    for (const name of quotedNames) {
      const value = tape.get(entity, name);
      values[length++] = value;
      // a missing field and every byte are told apart by what's mixed in before them
      hash = Math.imul(hash ^ (value === -1 ? 0x75 : 0x2c), 0x01000193);
      if (value === -1) {
        continue;
      }
      const kind = tape.kind(value);
      if (kind === K_OBJ || kind === K_ARR) {
        return undefined;
      }
      // the bytes as they are, a string keeps its quotes so it can't pass for a number
      hash = tape.hashBytes(value, hash);
    }
  }
  values.length = length;
  return hash;
}

/**
 * Whether two entities' fields, from {@link hashEntityKey}, have the same bytes. Their typenames,
 * first, are compared by their strings by the caller.
 */
function sameKey(tape: ResponseTape, a: number[], b: number[]): boolean {
  if (a.length !== b.length) {
    return false;
  }
  for (let i = 1; i < a.length; i++) {
    const aValue = a[i]!;
    const bValue = b[i]!;
    if (aValue === -1 || bValue === -1) {
      if (aValue !== bValue) {
        return false;
      }
      continue;
    }
    if (!tape.sameBytes(aValue, bValue)) {
      return false;
    }
  }
  return true;
}

/** Like {@link collectEntities}, for a target without context groups, rewrites or reuse. */
function collectEntitiesFromTape(
  { paths, requires, flatRequires }: EntityTarget,
  executionContext: QueryPlanExecutionContext,
  subgraphKeys: Record<string, string[][]> | undefined,
): CollectedEntities {
  const tape = executionContext.tape!;
  const { possibleTypes } = executionContext;
  const group: ContextGroup = {
    variables: {},
    representations: [],
    identityToIndex: new Map(),
  };
  // by the hash of their key, the key of every entity seen first and its representation's index,
  // -1 when it isn't sent
  const seenByHash = new Map<
    number,
    { typename: string; key: number[]; index: number }[]
  >();
  const key: number[] = [];
  // tape indexes, not objects
  const entities: number[] = [];
  const indexes: number[] = [];
  const pathPrefixes: (string | number)[][] = [];
  const listIndexes: number[] = [];
  const collect = (
    entity: number,
    pathPrefix: (string | number)[],
    listIndex: number,
  ) => {
    if (tape.kind(entity) !== K_OBJ) {
      return;
    }
    // a few fields, reading them across a merged entity costs less than indexing it
    const typenameNode = tape.get(entity, TYPENAME_KEY);
    const typename =
      typenameNode === -1 || tape.isNull(typenameNode)
        ? undefined
        : tape.typename(typenameNode);
    const hash =
      flatRequires && typename !== undefined
        ? hashEntityKey(
            tape,
            entity,
            typenameNode,
            typename,
            flatRequires,
            possibleTypes,
            key,
          )
        : undefined;
    if (typename === undefined) {
      return;
    }
    let index: number | undefined;
    const seen = hash === undefined ? undefined : seenByHash.get(hash);
    if (seen) {
      for (const candidate of seen) {
        if (
          candidate.typename === typename &&
          sameKey(tape, candidate.key, key)
        ) {
          index = candidate.index;
          break;
        }
      }
    }
    if (index === undefined) {
      const representation = projectRequires(
        requires,
        readRequiredFields(tape, entity, requires, {
          __typename: typename,
        }) as EntityRepresentation,
        possibleTypes,
        subgraphKeys && Object.hasOwn(subgraphKeys, typename)
          ? subgraphKeys[typename]
          : undefined,
      );
      if (!representation) {
        index = -1;
      } else {
        const identity = getRepresentationIdentity(representation);
        index = group.identityToIndex.get(identity);
        if (index === undefined) {
          index = group.representations.length;
          group.identityToIndex.set(identity, index);
          group.representations.push(representation);
        }
      }
      if (hash !== undefined) {
        const first = { typename, key: key.slice(), index };
        if (seen) {
          seen.push(first);
        } else {
          seenByHash.set(hash, [first]);
        }
      }
    }
    if (index === -1) {
      return;
    }
    entities.push(entity);
    indexes.push(index);
    pathPrefixes.push(pathPrefix);
    listIndexes.push(listIndex);
  };
  for (const path of paths) {
    traverseTape(
      tape,
      executionContext.tapeRoot!,
      path,
      0,
      possibleTypes,
      [],
      (value, valuePath) => {
        const pathPrefix = valuePath.slice();
        if (tape.kind(value) === K_ARR) {
          tape.forEachItem(value, (item, index) =>
            collect(item, pathPrefix, index),
          );
        } else {
          collect(value, pathPrefix, -1);
        }
      },
    );
  }
  return {
    groups: [group],
    offsets: [0, group.representations.length],
    entities: entities as unknown as EntityRepresentation[],
    indexes,
    pathPrefixes,
    listIndexes,
  };
}

/** Like {@link mergeEntities}: links every returned entity into the entities it was for. */
function mergeEntitiesFromTape(
  tape: ResponseTape,
  returned: number,
  collected: CollectedEntities,
  range: RepresentationRange,
) {
  if (returned === -1 || tape.kind(returned) !== K_ARR) {
    return;
  }
  const items: number[] = [];
  tape.forEachItem(returned, (item) => items.push(item));
  const linked = new Set<number>();
  const entities = collected.entities as unknown as number[];
  const { indexes } = collected;
  for (let position = 0; position < entities.length; position++) {
    const index = indexes[position]!;
    if (index < range.start || index >= range.end) {
      continue;
    }
    const entity = items[index - range.start];
    if (entity === undefined || tape.kind(entity) !== K_OBJ) {
      continue;
    }
    // a later fetch can merge into just one occurrence of a deduplicated entity
    tape.link(
      entities[position]!,
      linked.has(entity) ? tape.copyValue(entity) : entity,
    );
    linked.add(entity);
  }
}

/** Like {@link toExecutionResult}, writing the response straight from the tape. */
function writeResponseFromTape(
  executionContext: QueryPlanExecutionContext,
  projection: QueryPlan['projection'],
): ExecutionResult {
  const tape = executionContext.tape!;
  // the same bodies, every one of them shared with another request in flight, write the same
  // response, the last one written for the plan is taken as it is
  const reusable =
    tape.unsharedBodies === 0 &&
    executionContext.errors.length === 0 &&
    !readsVariables(projection);
  const last = reusable ? lastWrittenResponses.get(projection) : undefined;
  if (last && sameBodies(last.bodies, tape.bodies)) {
    releaseToPool(tapePool, tape);
    executionContext.tape = undefined;
    return createWrittenResult(last.response, undefined);
  }
  const fields = getProjectedFields(projection);
  const writer = writerPool.pop() ?? new ResponseWriter();
  executionContext.missedNonNullField = false;
  // the whole response, `{"data":...}`, its data is between the two
  writer.bytes(DATA_PREFIX);
  writeObjectFromTape(
    writer,
    executionContext,
    executionContext.tapeRoot!,
    fields,
    projection.rootType,
    null,
  );
  if (executionContext.missedNonNullField) {
    writer.reset();
    writer.bytes(DATA_PREFIX);
    writeObjectFromTape(
      writer,
      executionContext,
      executionContext.tapeRoot!,
      fields,
      projection.rootType,
      [],
    );
  }
  writer.byte(125);
  const response = writer.take();
  if (reusable && executionContext.errors.length === 0) {
    lastWrittenResponses.set(projection, {
      bodies: tape.bodies.slice(),
      response,
    });
  }
  // nothing reads them after the response is written, the next request can have them
  releaseToPool(writerPool, writer);
  releaseToPool(tapePool, executionContext.tape!);
  executionContext.tape = undefined;
  return createWrittenResult(
    response,
    executionContext.errors.length > 0
      ? executionContext.errors.map((error) =>
          trimErrorPath(error, projection.fields),
        )
      : undefined,
  );
}

/**
 * The last response written from bodies all shared, by the plan's projection, see
 * {@link writeResponseFromTape}. A body is shared only by requests in flight at once, so taking
 * its response is like deduplicating the request, nothing older than what a request got is sent.
 */
const lastWrittenResponses = new WeakMap<
  QueryPlan['projection'],
  { bodies: Uint8Array[]; response: Uint8Array }
>();

function sameBodies(a: Uint8Array[], b: Uint8Array[]): boolean {
  if (a.length !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
}

/** Whether a field of the projection has a condition, which reads the request's variables. */
const readsVariables = memoize1(function readsVariables(
  projection: QueryPlan['projection'],
): boolean {
  const reads = (fields: ProjectionField[]): boolean =>
    fields.some(
      (field) =>
        !!field.condition || (!!field.selections && reads(field.selections)),
    );
  return reads(projection.fields);
});

/** Tapes and writers ready for the next request, so their memory doesn't have to grow again. */
const tapePool: ResponseTape[] = [];
const writerPool: ResponseWriter[] = [];
function releaseToPool<T extends { reset(): void }>(pool: T[], item: T) {
  // as many as there are requests in flight at once, a few more aren't worth keeping
  if (pool.length < 64) {
    item.reset();
    pool.push(item);
  }
}

/** Like {@link projectObject}, `false` when it wrote `null`. */
function writeObjectFromTape(
  writer: ResponseWriter,
  executionContext: QueryPlanExecutionContext,
  view: number,
  fields: ProjectedField[],
  typeName: string,
  path: (string | number)[] | null,
): boolean {
  const tape = executionContext.tape!;
  const start = writer.length;
  // the fields of a merged object are resolved at once, the fields of a single one are read in
  // the order the subgraph wrote them
  const merged = tape.isMerged(view);
  const index = merged ? tape.resolve(view, fieldKeys(fields)) : -1;
  const cursors = merged ? -1 : tape.openCursors(view);
  writer.byte(123);
  let first = true;
  // scalar fields whose members follow each other in a subgraph's body are written as a run of
  // its bytes at once, keys and commas included: a field is found by its response key, so the
  // bytes are what writing them one by one would write. From the value of the first member of the
  // run to the value of the last one
  let runFirst = -1;
  let runLast = -1;
  for (let i = 0; i < fields.length; i++) {
    const field = fields[i]!;
    if (field.parentTypes && !field.parentTypes.includes(typeName)) {
      continue;
    }
    // the tape only takes conditions that don't read the value
    const failure =
      field.condition &&
      evaluateCondition(
        field.condition,
        field,
        typeName,
        undefined,
        executionContext,
      );
    if (failure === 'skip') {
      continue;
    }
    const value =
      failure || field.typename
        ? -1
        : merged
          ? tape.resolved(index + i)
          : tape.memberAt(view, field.quotedResponseKey, cursors);
    if (
      value !== -1 &&
      !field.selections &&
      tape.isScalar(value) &&
      !(field.nonNull && tape.isNull(value))
    ) {
      if (runLast !== -1 && tape.follows(runLast, value)) {
        runLast = value;
        continue;
      }
      if (runFirst !== -1) {
        tape.copyMembers(writer, runFirst, runLast);
      }
      if (!first) {
        writer.byte(44);
      }
      first = false;
      runFirst = runLast = value;
      continue;
    }
    if (runFirst !== -1) {
      tape.copyMembers(writer, runFirst, runLast);
      runFirst = runLast = -1;
    }
    writer.bytes(field.responseKeyPrefix, first ? 1 : 0);
    first = false;
    let written: boolean;
    if (failure) {
      writer.null();
      written = false;
    } else if (field.typename) {
      writer.string(typeName);
      written = true;
    } else {
      if (value === -1) {
        writer.null();
        written = false;
        if (field.nonNull && !path) {
          executionContext.missedNonNullField = true;
        } else if (field.nonNull && path) {
          const fieldPath = [...path, field.responseKey];
          // an upstream error (like a failed entity lookup) already explains the missing value
          const explained = executionContext.errors.some(
            (error) =>
              error.path &&
              error.path.length <= fieldPath.length &&
              error.path.every((segment, i) => segment === fieldPath[i]),
          );
          if (!explained) {
            executionContext.errors.push(
              new GraphQLError(
                `Cannot return null for non-nullable field ${typeName}.${field.name}.`,
                { path: fieldPath },
              ),
            );
          }
        }
      } else {
        path?.push(field.responseKey);
        written = writeValueFromTape(
          writer,
          executionContext,
          value,
          field,
          typeName,
          0,
          path,
        );
        path?.pop();
      }
    }
    // a `null` in a non-null field makes the parent `null`
    if (!written && field.nonNull) {
      closeLookups(tape, merged, index, cursors);
      writer.length = start;
      writer.null();
      return false;
    }
  }
  if (runFirst !== -1) {
    tape.copyMembers(writer, runFirst, runLast);
  }
  closeLookups(tape, merged, index, cursors);
  writer.byte(125);
  return true;
}

/** Like {@link projectValue}, `false` when it wrote `null`. */
function writeValueFromTape(
  writer: ResponseWriter,
  executionContext: QueryPlanExecutionContext,
  value: number,
  field: ProjectedField,
  parentTypeName: string,
  depth: number,
  path: (string | number)[] | null,
): boolean {
  const tape = executionContext.tape!;
  if (tape.isNull(value)) {
    writer.null();
    return false;
  }
  const kind = tape.kind(value);
  if (kind === K_ARR) {
    const start = writer.length;
    const itemNonNull = field.itemNonNull?.[depth];
    writer.byte(91);
    // walk each token once in an unmerged list rather than rescanning for every index
    const merged = tape.isMerged(value);
    for (
      let item = tape.firstItem(value), i = 0;
      item !== -1;
      item = tape.nextItem(value, item), i++
    ) {
      if (i) {
        writer.byte(44);
      }
      path?.push(i);
      const written = writeValueFromTape(
        writer,
        executionContext,
        merged ? tape.itemOf(value, i) : item,
        field,
        parentTypeName,
        depth + 1,
        path,
      );
      path?.pop();
      // a `null` in a list of non-null items makes the list `null`
      if (!written && itemNonNull) {
        writer.length = start;
        writer.null();
        return false;
      }
    }
    writer.byte(93);
    return true;
  }
  if (kind === K_OBJ && field.selections) {
    // the errors of the second pass name the type
    const typename =
      field.selectionsNeedTypename || path
        ? (tape.typename(tape.memberOf(value, TYPENAME_KEY)) ??
          getFieldTypeName(executionContext, parentTypeName, field.name))
        : '';
    return writeObjectFromTape(
      writer,
      executionContext,
      value,
      field.selections,
      typename,
      path,
    );
  }
  // a scalar, or an object of a custom scalar, as it is
  tape.copyTo(writer, value);
  return true;
}

/**
 * The result of the written response: `data` is parsed only when something reads it, and Yoga's
 * `stringify` writes the response from the written bytes when nothing did.
 */
function createWrittenResult(
  response: Uint8Array,
  errors: GraphQLError[] | undefined,
): ExecutionResult {
  const data = response.subarray(DATA_PREFIX.length, response.length - 1);
  let parsed: unknown;
  let read = false;
  const result = {} as ExecutionResult;
  Object.defineProperty(result, 'data', {
    enumerable: true,
    configurable: true,
    get() {
      if (!read) {
        parsed = JSON.parse(textDecoder.decode(data));
        read = true;
      }
      return parsed;
    },
    set(value) {
      parsed = value;
      read = true;
    },
  });
  if (errors) {
    result.errors = errors;
  }
  Object.defineProperty(result, 'stringify', {
    enumerable: false,
    configurable: true,
    writable: true,
    value(toStringify: ExecutionResult) {
      if (toStringify !== result || read) {
        return JSON.stringify(toStringify);
      }
      if (!result.errors && !result.extensions) {
        // the bytes as they are, the server sends them without encoding a string again
        return new JsonBytes(
          response.buffer as ArrayBuffer,
          response.byteOffset,
          response.length,
        ) as unknown as string;
      }
      let json = `{"data":${textDecoder.decode(data)}`;
      if (result.errors) {
        json += `,"errors":${JSON.stringify(result.errors)}`;
      }
      if (result.extensions) {
        json += `,"extensions":${JSON.stringify(result.extensions)}`;
      }
      return json + '}';
    },
  });
  return result;
}

const DATA_PREFIX = textEncoder.encode('{"data":');

/**
 * JSON as bytes, where a string is expected: a `Response` takes it as bytes, and it's the JSON
 * string where it's made one, like Yoga joining a batch's responses.
 */
class JsonBytes extends Uint8Array {
  override toString() {
    return textDecoder.decode(this);
  }
}

function closeLookups(
  tape: ResponseTape,
  merged: boolean,
  index: number,
  cursors: number,
) {
  if (merged) {
    tape.closeIndex(index);
  } else {
    tape.closeCursors(cursors);
  }
}
