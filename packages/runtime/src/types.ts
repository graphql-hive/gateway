import type { Plugin as EnvelopPlugin } from '@envelop/core';
import type { GenericAuthPluginOptions } from '@envelop/generic-auth';
import type { CircuitBreakerConfiguration } from '@graphql-hive/core';
import type { Logger, LogLevel } from '@graphql-hive/logger';
import type { PubSub } from '@graphql-hive/pubsub';
import type {
  BatchDelegateOptions,
  Instrumentation as GatewayRuntimeInstrumentation,
  TransportEntryAdditions,
  Transports,
  UnifiedGraphHandler,
  UnifiedGraphPlugin,
} from '@graphql-mesh/fusion-runtime';
import type { HMACUpstreamSignatureOptions } from '@graphql-mesh/hmac-upstream-signature';
import type { ResponseCacheConfig } from '@graphql-mesh/plugin-response-cache';
import type {
  KeyValueCache,
  MeshFetch,
  MeshFetchRequestInit,
} from '@graphql-mesh/types';
import type { FetchInstrumentation } from '@graphql-mesh/utils';
import type { HTTPExecutorOptions } from '@graphql-tools/executor-http';
import type {
  ExecutionRequest,
  IResolvers,
  TypeSource,
  ValidationRule,
} from '@graphql-tools/utils';
import type { CSRFPreventionPluginOptions } from '@graphql-yoga/plugin-csrf-prevention';
import type { UsePersistedOperationsOptions } from '@graphql-yoga/plugin-persisted-operations';
import type { MaybePromise } from '@whatwg-node/promise-helpers';
import type {
  DocumentNode,
  GraphQLSchema,
  ExecutionArgs as OriginalExecutionArgs,
  TypeInfo,
} from 'graphql';
import type {
  BatchingOptions,
  FetchAPI,
  RequestIdOptions,
  YogaInitialContext,
  Instrumentation as YogaInstrumentation,
  YogaMaskedErrorOpts,
  Plugin as YogaPlugin,
  YogaServerOptions,
} from 'graphql-yoga';
import { GraphQLResolveInfo } from 'graphql/type';
import type { UnifiedGraphConfig } from './handleUnifiedGraphConfig';
import type { UseContentEncodingOpts } from './plugins/useContentEncoding';
import type { AgentFactory } from './plugins/useCustomAgent';
import { DemandControlPluginOptions } from './plugins/useDemandControl';
import { HiveConsolePluginOptions } from './plugins/useHiveConsole';
import { InboundInflightRequestDeduplicationYogaPluginOptions } from './plugins/useInboundInflightReqDedupe';
import { PropagateHeadersOpts } from './plugins/usePropagateHeaders';
import { SubgraphErrorPluginOptions } from './plugins/useSubgraphErrorPlugin';
import { UpstreamRetryPluginOptions } from './plugins/useUpstreamRetry';
import { UpstreamTimeoutPluginOptions } from './plugins/useUpstreamTimeout';

export type { UnifiedGraphHandler, UnifiedGraphPlugin };
export type { TransportEntryAdditions, UnifiedGraphConfig };
export type { CircuitBreakerConfiguration };

export type GatewayConfig<
  TContext extends Record<string, any> = Record<string, any>,
> =
  | GatewayConfigSupergraph<TContext>
  | GatewayConfigSubgraph<TContext>
  | GatewayConfigProxy<TContext>;

export interface GatewayConfigContext {
  /**
   * WHATWG compatible Fetch implementation.
   */
  fetch: MeshFetch;
  /**
   * The logger to use throught Hive and its plugins.
   */
  log: Logger;
  /**
   * Current working directory.
   * Note that working directory does not exist in serverless environments and will therefore be empty.
   */
  cwd: string;
  /**
   * Event bus for pub/sub.
   */
  pubsub?: PubSub;
  /**
   * Cache Storage
   */
  cache?: KeyValueCache;
}

export interface GatewayContext
  extends GatewayConfigContext, YogaInitialContext {
  /**
   * Environment agnostic HTTP headers provided with the request.
   */
  headers: Record<string, string>;
  /**
   * Runtime context available within WebSocket connections.
   */
  connectionParams?: Record<string, string>;
}

export type GatewayPlugin<
  TPluginContext extends Record<string, any> = Record<string, any>,
  TContext extends Record<string, any> = Record<string, any>,
> = YogaPlugin<
  Partial<TPluginContext> & GatewayContext & TContext,
  GatewayConfigContext
> &
  UnifiedGraphPlugin<Partial<TPluginContext> & GatewayContext & TContext> & {
    onFetch?: OnFetchHook<Partial<TPluginContext> & TContext>;
    onCacheGet?: OnCacheGetHook;
    onCacheSet?: OnCacheSetHook;
    onCacheDelete?: OnCacheDeleteHook;
    /**
     * An Instrumentation instance that will wrap each phases of the request pipeline.
     * This should be used primarily as an observability tool (for monitoring, tracing, etc...).
     *
     * Note: The wrapped functions in instrumentation should always be called. Use hooks to
     *       conditionally skip a phase.
     */
    instrumentation?: Instrumentation<
      TPluginContext & TContext & GatewayContext
    >;
  };

export interface OnFetchHookPayload<TContext> {
  url: string;
  setURL(url: URL | string): void;
  options: MeshFetchRequestInit;
  setOptions(options: MeshFetchRequestInit): void;
  /**
   * The context is not available in cases where "fetch" is done in
   * order to pull a supergraph or do some internal work.
   *
   * The logger will be available in all cases.
   */
  context: (GatewayContext & TContext) | { log: Logger };
  info: GraphQLResolveInfo;
  fetchFn: MeshFetch;
  setFetchFn: (fetchFn: MeshFetch) => void;
  executionRequest?: ExecutionRequest;
  endResponse: (response$: MaybePromise<Response>) => void;
}

export interface OnFetchHookDonePayload {
  response: Response;
  setResponse: (response: Response) => void;
}

export type OnFetchHookDone = (
  payload: OnFetchHookDonePayload,
) => MaybePromise<void>;

export type OnFetchHook<TContext> = (
  payload: OnFetchHookPayload<TContext>,
) => MaybePromise<void | OnFetchHookDone>;

export type OnCacheGetHook = (
  payload: OnCacheGetHookEventPayload,
) => MaybePromise<OnCacheGetHookResult | void>;

export interface OnCacheGetHookEventPayload {
  cache: KeyValueCache;
  key: string;
  ttl?: number;
}

export interface OnCacheGetHookResult {
  onCacheHit?: OnCacheHitHook;
  onCacheMiss?: OnCacheMissHook;
  onCacheGetError?: OnCacheErrorHook;
}

export type OnCacheErrorHook = (payload: OnCacheErrorHookPayload) => void;

export interface OnCacheErrorHookPayload {
  error: Error;
}

export type OnCacheHitHook = (payload: OnCacheHitHookEventPayload) => void;
export interface OnCacheHitHookEventPayload {
  value: any;
}
export type OnCacheMissHook = () => void;

export type OnCacheSetHook = (
  payload: OnCacheSetHookEventPayload,
) => MaybePromise<OnCacheSetHookResult | void>;

export interface OnCacheSetHookResult {
  onCacheSetDone?: () => void;
  onCacheSetError?: OnCacheErrorHook;
}

export interface OnCacheSetHookEventPayload {
  cache: KeyValueCache;
  key: string;
  value: any;
  ttl?: number;
}

export type OnCacheDeleteHook = (
  payload: OnCacheDeleteHookEventPayload,
) => MaybePromise<OnCacheDeleteHookResult | void>;

export interface OnCacheDeleteHookResult {
  onCacheDeleteDone?: () => void;
  onCacheDeleteError?: OnCacheErrorHook;
}

export interface OnCacheDeleteHookEventPayload {
  cache: KeyValueCache;
  key: string;
}

export type Instrumentation<TContext extends Record<string, any>> =
  YogaInstrumentation<TContext> &
    GatewayRuntimeInstrumentation &
    FetchInstrumentation;

export interface GatewayConfigSupergraph<
  TContext extends Record<string, any> = Record<string, any>,
> extends GatewayConfigSchemaBase<TContext> {
  /**
   * SDL, path or an URL to the Federation Supergraph schema.
   *
   * Alternatively, CDN or GraphOS options for pulling a remote Federation Supergraph, or dev
   * fetcher options for composing one from local/introspected subgraphs.
   */
  supergraph:
    | UnifiedGraphConfig
    | GatewayHiveCDNOptions
    | GatewayGraphOSManagedFederationOptions
    | GatewayHiveDevOptions;
  /**
   * GraphQL schema polling interval in milliseconds when the {@link supergraph} is an URL.
   *
   * If {@link cache} is provided, the fetched {@link supergraph} will be cached setting the TTL to this interval in seconds.
   */
  pollingInterval?: number;

  /**
   * Enable or disable progressive override for labels.
   *
   * @example Using a custom header to enable progressive override for a given label.
   * ```ts
   * import { defineConfig } from '@graphql-hive/gateway';
   *
   * export const gatewayConfig = defineConfig({
   *   progressiveOverride(label, context) {
   *     if (label === "use-beta" && context.request.headers.has('use-beta')) {
   *       return true;
   *     }
   *     return false;
   *   }
   * });
   */
  progressiveOverride?: ProgressiveOverrideHandler;

  /**
   * Custom handler for the unified graph which is responsible for planning the
   * execution of federated queries.
   *
   * This option allows to provide a completely custom implementation of the unified graph handler.
   * It can be used to implement custom federation behavior or to integrate with other systems.
   *
   * @experimental This option is experimental and may change in the future.
   */
  unifiedGraphHandler?: UnifiedGraphHandler;

  /**
   * The most aliases one entity request to a subgraph may carry, like the Hive Router's
   * `traffic_shaping.all.max_aliases_per_request` and
   * `traffic_shaping.subgraphs.<name>.max_aliases_per_request`. Subgraphs that limit the aliases
   * of an operation can reject requests with more.
   *
   * A number applies to all subgraphs. A record sets it by subgraph name, with `"*"` applying to
   * the subgraphs that are not named. Every limit is an integer from 0 to 4294967295, where 0
   * counts as 1. There is no limit by default.
   *
   * Only the Hive Router runtime (`@graphql-hive/router-runtime`) uses this limit. Mesh /
   * stitching runtime still executes Federation `@fromContext` (via join
   * `contextArguments`) but does not split `@fromContext` fetches by alias
   * budget. On the Router runtime, batched entity fetches are planned to stay
   * within the limit, and a `@fromContext` fetch, which sends one aliased
   * `_entities` field per group of distinct context values, is split into as
   * many requests as it takes.
   *
   * Requests to a subgraph with a limit are not batched (see `__experimental__batchExecution`),
   * because batching would merge the split requests back into one.
   *
   * @example Allow at most 15 aliases per request, and 4 for the `accounts` subgraph.
   * ```ts
   * import { defineConfig } from '@graphql-hive/gateway';
   *
   * export const gatewayConfig = defineConfig({
   *   maxAliasesPerRequest: { '*': 15, accounts: 4 },
   * });
   * ```
   */
  maxAliasesPerRequest?: number | Record<string, number>;

  /**
   * Gracefully reload the supergraph by letting in-flight operations finish on
   * the previous schema generation instead of aborting them. Disabled by
   * default (previous generation is disposed immediately on reload).
   *
   * @see {@link GracefulSchemaReloadConfig}
   */
  gracefulSchemaReload?: GracefulSchemaReloadConfig;
}

export type ProgressiveOverrideHandler = (
  label: string,
  context: GatewayContext,
) => MaybePromise<boolean>;

export interface GatewayConfigSubgraph<
  TContext extends Record<string, any> = Record<string, any>,
> extends GatewayConfigSchemaBase<TContext> {
  /**
   * SDL, path or an URL to the Federation Subgraph schema.
   */
  subgraph: UnifiedGraphConfig;
  /**
   * GraphQL schema polling interval in milliseconds.
   */
  pollingInterval?: number;
}

export interface GatewayConfigSchemaBase<
  TContext extends Record<string, any>,
> extends GatewayConfigBase<TContext> {
  /**
   * Additional GraphQL schema type definitions.
   */
  additionalTypeDefs?: TypeSource;
  /**
   * Additional GraphQL schema resolvers.
   */
  additionalResolvers?:
    | (
        | IResolvers<unknown, GatewayContext & TContext>
        | IResolvers<unknown, GatewayContext>
      )
    | (
        | IResolvers<unknown, GatewayContext & TContext>
        | IResolvers<unknown, GatewayContext>
      )[];
}

export interface GatewayConfigProxy<
  TContext extends Record<string, any> = Record<string, any>,
> extends GatewayConfigBase<TContext> {
  /**
   * HTTP executor to proxy all incoming requests to another HTTP endpoint.
   */
  proxy: HTTPExecutorOptions & { endpoint: string };
  /**
   * SDL, path or an URL to the GraphQL schema.
   *
   * Alternatively, CDN options for pulling a remote GraphQL schema.
   */
  schema?: GraphQLSchema | DocumentNode | string | GatewayHiveCDNOptions;
  /**
   * GraphQL schema polling interval in milliseconds.
   */
  pollingInterval?: number;
  /**
   * Disable GraphQL validation on the gateway
   *
   * By default, the gateway will validate the query against the schema before sending it to the executor.
   * This is recommended to be enabled, but can be disabled for performance reasons.
   *
   * @default false
   */
  skipValidation?: boolean;
}

export interface GatewayHiveCDNOptions {
  type: 'hive';
  /**
   * GraphQL Hive CDN endpoint URL.
   */
  endpoint: string | [string, string];
  /**
   * GraphQL Hive CDN access key.
   */
  key: string;
  circuitBreaker?: CircuitBreakerConfiguration;
}

export type DevFetcherTargetReference =
  | { byId: string | number; bySelector?: never }
  | {
      byId?: never;
      bySelector: {
        organizationSlug: string;
        projectSlug: string;
        targetSlug: string;
      };
    };

export type HiveDevService = {
  name: string;
  url: string;
} & (
  | {
      /**
       * Read the schema from an SDL file rather than introspecting `url`.
       * Only supported when running in Node.js.
       */
      source: 'file';
      /** Path to the service's SDL file, resolved against the gateway's working directory. */
      schema: string;
    }
  | {
      /**
       * How to obtain the schema from `url`.
       * - `federation` (default): query the federation `_service { sdl }` field.
       * - `graphql`: perform standard GraphQL introspection (the `IntrospectionQuery`) and print
       *   the resulting schema.
       */
      source?: 'federation' | 'graphql';
    }
);

export interface GatewayHiveDevOptions {
  type: 'dev';
  /** Subgraphs to compose into the supergraph. */
  services: HiveDevService[];
  /**
   * Compose through the Hive registry instead of locally. The registry composes the target's
   * latest schema with these services replaced by name. Requires {@link token}.
   */
  remote?: boolean;
  /**
   * Hive registry GraphQL API endpoint used for remote composition.
   * Defaults to `https://app.graphql-hive.com/graphql` (Hive Cloud); set it for self-hosted Hive.
   */
  registry?: string;
  /** Hive registry access token used for remote composition. */
  token?: string;
  /** The target to compose against when composing remotely. */
  target?: DevFetcherTargetReference | null;
  /** Compose against the target's latest schema version even if it isn't composable. */
  unstable__forceLatest?: boolean;
  /** Guards composition so it isn't attempted more frequently than the circuit breaker allows. */
  circuitBreaker?: CircuitBreakerConfiguration;
}

export interface GatewayHiveReportingOptions extends Omit<
  HiveConsolePluginOptions,
  // we omit this property because we define persisted documents in GatewayHivePersistedDocumentsOptions
  'persistedDocuments'
> {
  type: 'hive';
  /** GraphQL Hive registry access token. */
  token: string;
  /** The target to which the usage data should be reported to. */
  target?: string;
}

export interface GatewayGraphOSOptions {
  type: 'graphos';
  /**
   * The graph ref of the managed federation graph.
   * It is composed of the graph ID and the variant (`<YOUR_GRAPH_ID>@<VARIANT>`).
   *
   * You can find a a graph's ref at the top of its Schema Reference page in Apollo Studio.
   */
  graphRef: string;
  /**
   * The API key to use to authenticate with the managed federation up link.
   * It needs at least the `service:read` permission.
   *
   * [Learn how to create an API key](https://www.apollographql.com/docs/federation/v1/managed-federation/setup#4-connect-the-gateway-to-studio)
   */
  apiKey: string;
}

export interface GatewayGraphOSManagedFederationOptions extends GatewayGraphOSOptions {
  /**
   * Maximum number of retries to attempt when fetching the schema from the managed federation up link.
   */
  maxRetries?: number;
  /**
   * Minimum delay in seconds
   */
  minDelaySeconds?: number;
  /**
   * Delay of seconds on retries
   */
  retryDelaySeconds?: number;
  /**
   * The URL of the managed federation up link. When retrying after a failure, you should cycle through the default up links using this option.
   *
   * Uplinks are available in `DEFAULT_UPLINKS` constant.
   *
   * This options can also be defined using the `APOLLO_SCHEMA_CONFIG_DELIVERY_ENDPOINT` environment variable.
   * It should be a comma separated list of up links, but only the first one will be used.
   *
   * Default: 'https://uplink.api.apollographql.com/' (Apollo's managed federation up link on GCP)
   *
   * Alternative: 'https://aws.uplink.api.apollographql.com/' (Apollo's managed federation up link on AWS)
   */
  upLink?: string;
  /**
   * Agent Version to report to the usage reporting API
   *
   * @default "hive-gateway@VERSION_OF_GW"
   */
  agentVersion?: string;
  /**
   * Client name to report to the usage reporting API
   *
   * @default incoming `apollo-graphql-client-name` HTTP header
   */
  clientName?(req: Request): MaybePromise<string>;
  /**
   * Client version to report to the usage reporting API
   *
   * @default incoming `apollo-graphql-client-version` HTTP header
   */
  clientVersion?(req: Request): MaybePromise<string>;
}

export interface GatewayGraphOSReportingOptions extends GatewayGraphOSOptions {
  /**
   * Usage report endpoint
   *
   * Defaults to GraphOS endpoint (https://usage-reporting.api.apollographql.com/api/ingress/traces)
   */
  endpoint?: string;
}

/**
 * Use Hive's CDN for persisted documents.
 *
 * [See more.](https://the-guild.dev/graphql/hive/docs/features/app-deployments#persisted-documents-on-graphql-server-and-gateway)
 * */
export interface GatewayHivePersistedDocumentsOptions {
  type: 'hive';
  /**
   * GraphQL Hive persisted documents CDN endpoint URL.
   */
  endpoint: string | [string, string];
  /**
   * Circuit Breaker configuration to customize CDN failures handling and switch to mirror endpoint.
   */
  circuitBreaker?: CircuitBreakerConfiguration;
  /**
   * GraphQL Hive persisted documents CDN access token.
   */
  token: string;
  /**
   * Whether arbitrary documents should be allowed along-side persisted documents.
   *
   * Alternatively, you can provide a function that returns a boolean value based on
   * the request's headers.
   *
   * @default false
   */
  allowArbitraryDocuments?:
    | boolean
    // @graphql-hive/core/client#AllowArbitraryDocumentsFunction which uses yoga's allowArbitraryOperations(request: Request)
    | ((request: Request) => MaybePromise<boolean>);
  /**
   * TTL in seconds for cached persisted documents.
   * When set (and the gateway cache is configured), enables Layer 2 caching.
   * Requires a cache backend to be configured via the `cache` option.
   */
  cacheTtlSeconds?: number;
  /**
   * TTL in seconds for negative cache entries (document not found).
   * If not set, defaults to 60 seconds (applied by the underlying library).
   * Set to 0 to disable negative caching.
   */
  cacheNotFoundTtlSeconds?: number;
  /**
   * Key prefix for cached persisted documents.
   * @default "hive:pd:"
   */
  cacheKeyPrefix?: string;
}

/**
 * Options for gracefully reloading the supergraph ("generation overlap").
 *
 * By default, when the supergraph schema changes, the previous generation
 * (executor + subgraph transports) is disposed immediately, which aborts any
 * in-flight operation still running on it with an `extensions.code:
 * "SCHEMA_RELOAD"` / HTTP 503 error (queries are then retried on the new schema
 * by the built-in retry-on-schema-reload plugin; mutations are not).
 *
 * When this option is provided, the previous generation is instead kept alive
 * and only NEW requests are routed to the new generation. In-flight operations
 * on the previous generation are allowed to finish ("drain") under the schema
 * they were admitted on, and the previous generation is disposed once it is idle
 * — or force-disposed once {@link drainTimeout} elapses, whichever comes first.
 * Incremental-delivery operations (`@defer` / `@stream`) are kept alive until
 * their stream ends.
 *
 * Subscriptions are NOT pinned: they are long-lived, so a subscription on a
 * superseded generation ends with `SCHEMA_RELOAD` when that generation is
 * disposed — immediately on reload when it has no in-flight operations,
 * otherwise once it finishes draining (at the latest after
 * {@link drainTimeout}) — and the client reconnects against the new schema.
 *
 * Schema-replacing plugins must preserve the schema object supplied by the
 * gateway. If a plugin replaces or rebuilds it, the gateway cannot associate
 * operations with their schema generation, so graceful reload does not protect
 * those operations. The gateway logs a warning once when this occurs.
 */
export interface GracefulSchemaReloadConfig {
  /**
   * Maximum time, in milliseconds, to keep a superseded schema generation alive
   * so that in-flight operations can finish before it is force-disposed
   * (aborting any operations still in flight, as in the default behavior).
   *
   * Must be greater than 0 to enable graceful reload.
   */
  drainTimeout: number;
  /**
   * Maximum number of schema generations kept alive at the same time (the
   * current generation plus any still-draining previous generations). When a
   * reload would exceed this number, the oldest draining generation is
   * force-disposed. Must be at least 1.
   *
   * @default 10
   */
  maxConcurrentGenerations?: number;
}

export interface GatewayConfigBase<TContext extends Record<string, any>> {
  /** Usage reporting options. */
  reporting?: GatewayHiveReportingOptions | GatewayGraphOSReportingOptions;
  /** Persisted documents options. */
  persistedDocuments?:
    | GatewayHivePersistedDocumentsOptions
    | (Omit<
        UsePersistedOperationsOptions<GatewayContext>,
        'allowArbitraryOperations'
      > & {
        /**
         * Whether arbitrary documents should be allowed along-side persisted documents.
         *
         * Alternatively, you can provide a function that returns a boolean value based on
         * the request's headers.
         *
         * @default false
         */
        allowArbitraryDocuments?:
          | boolean
          // @graphql-hive/core/client#AllowArbitraryDocumentsFunction which uses yoga's allowArbitraryOperations(request: Request)
          | ((request: Request) => MaybePromise<boolean>);
      });
  /**
   * A map, or factory function, of transport kinds to their implementations.
   *
   * @example Providing a module exporting a transport.
   *
   * ```ts
   * import { defineConfig } from '@graphql-hive/gateway';
   *
   * export const gatewayConfig = defineConfig({
   *   transports: {
   *     http: import('@graphql-mesh/transport-http'),
   *   },
   * });
   * ```
   */
  transports?: Transports;
  /**
   * Configure Transport options for each subgraph.
   *
   * @example Adding subscriptions support for Federation v2 subgraphs.
   *
   * ```ts
   * import { defineConfig } from '@graphql-hive/gateway';
   *
   * export const gatewayConfig = defineConfig({
   *   transportEntries: {
   *     '*.http': { // all subgraphs that use the "http" transport kind
   *       options: {
   *         subscriptions: {
   *           ws: {
   *             endpoint: '/subscriptions',
   *           },
   *         },
   *       },
   *     },
   *   },
   * });
   * ```
   */
  transportEntries?: TransportEntryAdditions;
  /**
   * Gateway plugins that are compatible with GraphQL Yoga, envelop and Mesh.
   */
  plugins?(context: GatewayConfigContext): (
    | EnvelopPlugin
    | EnvelopPlugin<GatewayContext>
    | EnvelopPlugin<GatewayContext & TContext>
    //
    | YogaPlugin
    | YogaPlugin<GatewayContext>
    | YogaPlugin<GatewayContext & TContext>
    //
    | GatewayPlugin
    | GatewayPlugin<any, GatewayContext>
    | GatewayPlugin<any, GatewayContext & TContext>
  )[];
  /**
   * Enable, disable or configure CORS.
   */
  cors?: YogaServerOptions<unknown, GatewayContext & TContext>['cors'];
  /**
   * Show, hide or configure GraphiQL.
   */
  graphiql?: YogaServerOptions<unknown, GatewayContext & TContext>['graphiql'];
  /**
   * Accepts a factory function that returns GraphiQL HTML, this replaces the existing GraphiQL
   * So this option can be also used to provide an offline GraphiQL
   * @see https://the-guild.dev/graphql/yoga-server/docs/features/graphiql#offline-usage
   */
  renderGraphiQL?: YogaServerOptions<
    unknown,
    GatewayContext & TContext
  >['renderGraphiQL'];
  /**
   * Whether the landing page should be shown.
   */
  landingPage?: boolean;
  /**
   * Enable and define a limit for [Request Batching](https://github.com/graphql/graphql-over-http/blob/main/rfcs/Batching.md).
   */
  batching?: BatchingOptions;
  /**
   * WHATWG compatible Fetch implementation.
   *
   * If you want to change the fetch function implementation, use `useCustomFetch` plugin.
   * But we do not recommend changing the fetch implementation unless you know what you are doing.
   *
   * @warning Do not use this option unless you know what you are doing.
   */
  fetchAPI?: Partial<
    Omit<FetchAPI, 'fetch'> & {
      fetch?: MeshFetch;
    }
  >;
  /**
   * Enable, disable or implement a custom logger for logging.
   *
   * @default true
   *
   * @see https://the-guild.dev/graphql/hive/docs/gateway/logging-and-error-handling
   */
  logging?: boolean | Logger | LogLevel | undefined;
  /**
   * Endpoint of the GraphQL API.
   */
  graphqlEndpoint?: string;
  /**
   * Configure error masking for more control over the exposed errors.
   *
   * Throwing `EnvelopError` or `GraphQLError`s within your GraphQL resolvers exposes the full error to the client through a well-formatted GraphQL response.
   *
   * Upstream timeouts are masked too, but keep the `GATEWAY_TIMEOUT` code so that clients can tell them apart from internal failures.
   *
   * @see https://the-guild.dev/graphql/yoga-server/docs/features/error-masking
   *
   * @default true
   */
  maskedErrors?: boolean | Partial<YogaMaskedErrorOpts>;
  /**
   * Cache storage interface for various operations that can get cached.
   *
   * For example, the fetched {@link supergraph} will be cached setting the TTL to the provided polling interval in seconds when it's behind and URL.
   */
  cache?: KeyValueCache;
  pubsub?: PubSub;
  /**
   * Health check endpoint
   */
  healthCheckEndpoint?: string;
  /**
   * Readiness check endpoint
   */
  readinessCheckEndpoint?: string;
  /**
   * Working directory to run Hive Gateway with.
   */
  cwd?: string;

  // Product Options

  /**
   * The name of the product.
   *
   * @default 'GraphQL Mesh'
   */
  productName?: string;

  /**
   * The description of the product.
   *
   * @default 'serve GraphQL federated architecture for any API service(s)'
   */
  productDescription?: string;

  /**
   * The name of the package.
   *
   * @default '@graphql-hive/gateway'
   */
  productPackageName?: string;

  /**
   * The logo of the product.
   */
  productLogo?: string;

  /**
   * The name of the playground.
   */
  playgroundName?: string;

  /**
   * The link to the product website
   */
  productLink?: string;

  // Builtin plugins

  /**
   * Enable response caching
   *
   * [Learn more](https://graphql-hive.com/docs/gateway/other-features/performance/response-caching)
   */
  responseCaching?: Omit<ResponseCacheConfig, keyof GatewayConfigContext>;

  /**
   * Enable compression and decompression of HTTP requests and responses
   *
   * [Learn more](https://graphql-hive.com/docs/gateway/other-features/performance/compression)
   */
  contentEncoding?: boolean | UseContentEncodingOpts;

  /**
   * Enable `@defer` and `@stream` support.
   *
   * - `true` - client-facing incremental delivery; deferred selections are
   *   handled at the gateway (omitted from subgraph requests by default).
   * - `{ subgraph: true }` - also forward `@defer` to every subgraph that
   *   supports incremental delivery.
   * - `{ subgraph: { users: true, '*': false } }` - per-subgraph forward;
   *   `"*"` is the default fallback.
   *
   * Subgraph forward requires subgraphs to accept `@defer` and return
   * multipart incremental payloads. Without `subgraph`, behavior stays
   * gateway-owned (safe for subgraphs that do not support `@defer`).
   *
   * @experimental This feature is experimental and may change in the future.
   *
   * [Learn more](https://graphql-hive.com/docs/gateway/defer-stream)
   */
  deferStream?:
    | boolean
    | {
        /**
         * Forward `@defer` to subgraphs (`true` = all, or a per-name map).
         * @default undefined (gateway-owned omit; do not forward)
         */
        subgraph?: boolean | Record<string, boolean>;
      };

  /**
   * GraphQL Multipart Request support.
   *
   * @see https://github.com/jaydenseric/graphql-multipart-request-spec
   *
   * @default false
   */
  multipart?: boolean;

  /**
   * Maximum request body size in bytes. Set to `false` to disable the limit.
   *
   * @default 25000000
   */
  maxRequestBodySize?: number | false;

  /**
   * Enable execution cancellation.
   *
   * When the client disconnects or aborts the request, the gateway stops
   * executing the operation instead of continuing to resolve fields whose
   * results would never be delivered. This frees up resources early.
   *
   * Set to `false` to keep executing operations even after the client went away.
   *
   * @default true
   *
   * [Learn more](https://graphql-hive.com/docs/gateway/other-features/performance/execution-cancellation)
   */
  executionCancellation?: boolean;

  /**
   * Enable upstream cancellation.
   *
   * When the client disconnects or aborts the request, the gateway also aborts
   * the in-flight requests it made to the upstream subgraphs, so that they
   * can stop doing work whose results would never be used.
   *
   * Set to `false` to let upstream requests run to completion even after the
   * client went away.
   *
   * @default true
   *
   * [Learn more](https://graphql-hive.com/docs/gateway/other-features/performance/upstream-cancellation)
   */
  upstreamCancellation?: boolean;

  /**
   * Disable introspection
   *
   * [Learn more](https://graphql-hive.com/docs/gateway/other-features/security/disable-introspection)
   *
   * @default false
   */
  disableIntrospection?: DisableIntrospectionOptions<TContext>;

  /**
   * CSRF Prevention
   *
   * [Learn more](https://graphql-hive.com/docs/gateway/other-features/security/csrf-prevention)
   */
  csrfPrevention?: CSRFPreventionPluginOptions;

  /**
   * Providing a custom HTTP(S) Agent to manipulate the HTTP(S) requests.
   *
   * [Learn more](https://graphql-hive.com/docs/gateway/other-features/security/https)
   */
  customAgent?: AgentFactory<GatewayContext & Partial<TContext>>;

  /**
   * Generic Auth Configuration
   */
  genericAuth?: GenericAuthPluginOptions<
    Record<string, any>, // convenient for strict tsconfig environment
    GatewayContext & Partial<TContext>
  >;

  /**
   * HMAC Signature Handling
   *
   * [Learn more](https://graphql-hive.com/docs/gateway/other-features/security/hmac-signature)
   */
  hmacSignature?: HMACUpstreamSignatureOptions;

  /**
   * Enable WebHooks handling
   */
  webhooks?: boolean;

  /**
   * Header Propagation
   */
  propagateHeaders?: PropagateHeadersOpts<TContext>;

  /**
   * Upstream Timeout
   *
   * Configure the timeout for upstream requests.
   */
  upstreamTimeout?: UpstreamTimeoutPluginOptions;

  /**
   * Upstream Request Retry
   *
   * Configure the retry for upstream requests.
   */
  upstreamRetry?: UpstreamRetryPluginOptions;

  /**
   * Sets a hard end-to-end time limit in milliseconds for the
   * entire request lifecycle — from connection to response completion.
   *
   * Unlike Node's `requestTimeout`, this timer is NOT cancelled when the body
   * is received; it runs until the response is finished or the socket
   * is destroyed.
   */
  requestDeadline?: number;

  /**
   * Configure the request ID for the gateway
   *
   * The incoming request ID header is not trusted by default. Set `trustHeader` to `true`
   * when the gateway is reachable only through a proxy that sets the header itself.
   *
   * @default true
   */
  requestId?: boolean | RequestIdOptions<Partial<TContext>>;

  /**
   * Demand Control
   *
   * Configure the demand control for upstream requests.
   */
  demandControl?: DemandControlPluginOptions;

  /**
   * Enable/disable batching the requests to the subgraphs
   *
   * Do not use it unless you know what you are doing.
   *
   * @experimental
   */
  __experimental__batchExecution?: boolean;

  /**
   * Configure the delegation batching options for all types on all subgraphs
   *
   * Do not use it unless you know what you are doing!
   *
   * @experimental
   */
  __experimental__batchDelegateOptions?: BatchDelegateOptions;

  /**
   * Forward the response of a subgraph to the client without parsing and
   * serializing it again.
   *
   * Applies to a query whose only root field is resolved by a single subgraph
   * request that selects exactly what the client selects. The response bytes of
   * the subgraph are then checked against the schema (shape, nullability, leaf
   * types) and become the response body. When the operation is not eligible or
   * the check fails, the operation is executed as usual from the same subgraph
   * response.
   *
   * Only with a supergraph that is executed by the default (stitching) runtime.
   *
   * @experimental
   * @default false
   */
  __experimental__rawForward?: boolean;

  /**
   * Subgraph error handling
   */
  subgraphErrors?: SubgraphErrorPluginOptions | false;

  /**
   * Process cookie headers
   *
   * Now [`request`](https://developer.mozilla.org/en-US/docs/Web/API/Request) object in the GraphQL Context will have [`cookieStore`](https://developer.mozilla.org/en-US/docs/Web/API/CookieStore).
   *
   * This feature flag needs to be enabled for plugins such as:
   * [JWT Plugin with cookies](https://the-guild.dev/graphql/hive/docs/gateway/authorization-authentication#token-lookup)
   *
   * You can learn more about the underlying GraphQL Yoga plugin [here](https://the-guild.dev/graphql/yoga-server/docs/features/cookies)
   */
  cookies?: boolean;

  /**
   * Enable inflight request deduplication for incoming requests to the gateway.
   *
   * When enabled, if multiple identical requests are received by the gateway while the first one is still being processed,
   * only the first request will be executed and the rest will wait for its result,
   * which will then be shared among all identical requests.
   *
   * This can be useful to reduce the load on the gateway and the subgraphs in case of high traffic and identical requests.
   *
   * By default it includes;
   * - HTTP Request Method (e.g. GET, POST)
   * - Request URL
   * - Selected Request Headers (e.g. Authorization, Client-Name, etc...)
   * - GraphQL Operation AST
   * - GraphQL Operation Name
   * - GraphQL Operation Variables
   *
   * By default it takes all headers into account, but you can provide a `shouldIncludeHeader` function to control which headers are included in the deduplication key calculation.
   *
   * ```ts
   * import { defineConfig } from '@graphql-hive/gateway';
   *
   * export const gatewayConfig = defineConfig({
   *   inboundInflightRequestDeduplication: {
   *     // Only include the "authorization" header in the deduplication key calculation
   *     shouldIncludeHeader: headerName => headerName === 'authorization'
   *   },
   * });
   * ```
   * @default false
   */
  inboundInflightRequestDeduplication?:
    boolean | InboundInflightRequestDeduplicationYogaPluginOptions<TContext>;
}

interface DisableIntrospectionOptions<TContext extends Record<string, any>> {
  disableIf?: (args: {
    context: GatewayContext & Partial<TContext>;
    params: ValidateFunctionParameters;
  }) => boolean;
}

interface ValidateFunctionParameters {
  /**
   * GraphQL schema instance.
   */
  schema: GraphQLSchema;
  /**
   * Parsed document node.
   */
  documentAST: DocumentNode;
  /**
   * The rules used for validation.
   * validate uses specifiedRules as exported by the GraphQL module if this parameter is undefined.
   */
  rules?: ValidationRule[];
  /**
   * TypeInfo instance which is used for getting schema information during validation
   */
  typeInfo?: TypeInfo;
  options?: {
    maxErrors?: number;
  };
}

export type ExecutionArgs<TContext> = Omit<
  OriginalExecutionArgs,
  'contextValue'
> & {
  contextValue?: TContext;
};
