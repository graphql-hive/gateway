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
 * Prior Gateway Envelop wrapper always set a default message with `{id}` filled
 * from the resolved bucket identity. Mesh does not inject `{id}` into message
 * templates, so bake the same wording when `message` is omitted: for an
 * `identifier` string (literal or Mesh template), include it in the message;
 * otherwise use the Mesh field-only default.
 */
function withGatewayDefaultMessage(config: RateLimitConfig): RateLimitConfig {
  if (config.message != null) {
    return config;
  }
  const fieldName = `${config.type}.${config.field}`;
  if ('identifier' in config && config.identifier != null) {
    return {
      ...config,
      message: `Rate limit of "${fieldName}" exceeded for "${config.identifier}"`,
    };
  }
  return {
    ...config,
    message: `Rate limit of "${fieldName}" exceeded`,
  };
}

/**
 * Field-level rate limiting via Mesh `@graphql-mesh/plugin-rate-limit`.
 *
 * Enable with `rateLimiting: true` (directives only) or
 * `rateLimiting: { config: [...] }` (programmatic rules). Both surfaces share
 * the Mesh admit path (identity API, window grammar, Redis Lua sliding window).
 */
export function useRateLimiting<T extends Record<string, unknown> = {}>({
  config = [],
  cache,
}: RateLimitingOptions): EnvelopPlugin<T> {
  return useMeshRateLimit({
    cache,
    config: config.map(withGatewayDefaultMessage),
  }) as EnvelopPlugin<T>;
}
