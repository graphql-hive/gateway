---
'@graphql-hive/gateway-runtime': minor
'@graphql-hive/router-runtime': minor
---

Reuse Entities From Earlier Fetches

Set `entityReuse: true` to let the Hive Router runtime copy eligible entity fields from the response and omit redundant subgraph fetches. The option is off by default and requires a `@graphql-hive/router-query-planner` version that emits entity reuse metadata.
