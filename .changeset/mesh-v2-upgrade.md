---
'@graphql-hive/gateway': minor
'@graphql-hive/gateway-runtime': minor
'@graphql-hive/router-runtime': patch
'@graphql-hive/plugin-aws-sigv4': patch
'@graphql-hive/gateway-testing': patch
---

Upgrade Hive Gateway to Mesh v2.

Hive Gateway now runs on Mesh runtime 3.x with Connect transports (`@graphql-mesh/transport-connect` instead of REST), Mesh subgraph schema building via `@graphql-mesh/subgraph`, and the matching `@graphql-tools/{federation,stitch,delegate}` majors. Node engines move to `>=22.18.0`.

Subgraph mode (`serveSubgraph`) builds the executable schema with Mesh `buildSubgraphSchema` (Connect directives, Mesh `@source` transforms, Federation `_entities` / `_service`, `@lookup`, pubsub) instead of hand-seeding Connect transport entries. Mesh APIs take `log` instead of the legacy `logger` wrapper.

The Mesh / stitching runtime resolves Federation `@fromContext` the same way the Hive Router runtime already did. `maxAliasesPerRequest` remains Router-runtime only.
