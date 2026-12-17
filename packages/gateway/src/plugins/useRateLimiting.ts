import type { Plugin as EnvelopPlugin } from '@envelop/core';
import useMeshRateLimit, {
  type IdentifyFn,
  type RateLimitConfig,
  type RateLimitPluginOptions,
} from '@graphql-mesh/plugin-rate-limit';

/**
 * Field rate-limit rule for Hive Gateway `rateLimiting.config`.
 * Same shape as `@graphql-mesh/plugin-rate-limit` programmatic config
 * (`identifier` | `identifyFn` | `identityArgs`).
 */
export type RateLimitingConfig = RateLimitConfig;

export type RateLimitingOptions = RateLimitPluginOptions;

export type { IdentifyFn };

/**
 * Field-level rate limiting via Mesh `@graphql-mesh/plugin-rate-limit`.
 *
 * Enable with `rateLimiting: true` (directives only) or
 * `rateLimiting: { config: [...] }` (programmatic rules). Both surfaces share
 * the Mesh admit path (identity API, window grammar, Redis Lua sliding window).
 */
export function useRateLimiting<T extends Record<string, unknown> = {}>(
  options: RateLimitingOptions,
): EnvelopPlugin<T> {
  return useMeshRateLimit(options) as EnvelopPlugin<T>;
}
