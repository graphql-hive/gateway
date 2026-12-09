---
'@graphql-hive/router-runtime': patch
---

Reduce Router Execution Overhead

The router deduplicates entity representations by key, tracks entities in parallel arrays, and compiles response projections once per plan. Subgraph transforms are cached for each schema, and a failed plan is retried on the next request.
