---
'@graphql-hive/gateway': minor
'@graphql-hive/router-runtime': minor
---

Reuse Entities From Earlier Fetches

Use `createUnifiedGraphHandler({ entityReuse: true })` from `@graphql-hive/router-runtime` to copy eligible entity fields from earlier fetches and omit redundant subgraph requests. The option is off by default and requires a `@graphql-hive/router-query-planner` version that emits entity reuse metadata.

When using the Hive Router runtime through the Gateway CLI, set `HIVE_ROUTER_RUNTIME_ENTITY_REUSE=1` to enable entity reuse for the CLI's router handler.
