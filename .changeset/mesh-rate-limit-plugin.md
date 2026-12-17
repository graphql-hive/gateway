---
'@graphql-hive/gateway': minor
---

Switch Hive Gateway field rate limiting to Mesh `@graphql-mesh/plugin-rate-limit` (shared admit path with Mesh: `identifier` / `identifyFn` / `identityArgs`, Mesh window grammar, Redis Lua sliding window).

`rateLimiting: true` still enables the plugin for `@rateLimit` on the supergraph (for example subgraph SDL with `@composeDirective`). `rateLimiting: { config: [...] }` keeps the same programmatic shape; optional `message` uses Mesh string interpolation (prefer explicit safe fields). Drop `@envelop/rate-limiter`.

Redis / multi-instance: stop old writers, delete physical `rate-limit:*` keys (include any `ioredis` `keyPrefix`), then start only Mesh-plugin Gateway builds. Mixed old/new writers under the same keys fail or reset quotas. Redis ACL needs `EVAL` (or `+@scripting`) plus GET/SET/TIME and sorted-set commands used by the Mesh Lua admit path.
