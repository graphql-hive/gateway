---
'@graphql-hive/gateway': patch
---

Deprecate the `jit` option and `--jit` CLI flag

Setting them has no effect other than logging a deprecation warning. Just-In-Time compilation of GraphQL documents is not necessary in light of recent JavaScript engine improvements, so `@graphql-mesh/plugin-jit` is not a dependency of the gateway.
