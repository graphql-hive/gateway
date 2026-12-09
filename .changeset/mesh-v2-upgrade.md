'@graphql-hive/gateway': minor
'@graphql-hive/gateway-runtime': minor
'@graphql-hive/router-runtime': patch
'@graphql-hive/plugin-aws-sigv4': patch
'@graphql-hive/gateway-testing': patch
---

Upgrade to Mesh v2 and the latest Stitching dependencies

- Hive Gateway now runs on the new Stitching Runtime
- The connector directives `@connect` and `@source` automatically resolve to `@graphql-mesh/transport-connect`
- Subgraph mode (`serveSubgraph`) now builds the executable schema with Mesh `buildSubgraphSchema` from `@graphql-mesh/subgraph`, covering Connect directives, `@source` transforms, Federation `_entities` / `_service`, `@lookup` and pubsub
- The legacy `logger` wrapper has been dropped since Mesh v2 no longer needs it
- Federation `@fromContext` is now supported by the Stitching Runtime
