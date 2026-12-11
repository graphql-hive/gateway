---
'@graphql-hive/gateway': patch
'@graphql-hive/gateway-runtime': patch
'@graphql-hive/router-runtime': patch
'@graphql-hive/gateway-testing': patch
'@graphql-hive/plugin-aws-sigv4': patch
'@graphql-hive/plugin-deduplicate-request': patch
'@graphql-hive/plugin-opentelemetry': patch
'@graphql-mesh/hmac-upstream-signature': patch
'@graphql-mesh/plugin-jwt-auth': patch
'@graphql-mesh/plugin-prometheus': patch
---

dependencies updates:

- Upgrade the Mesh and GraphQL Tools dependencies from [Mesh release #10111](https://github.com/ardatan/graphql-mesh/pull/10111), including `@graphql-tools/executor-common@^2.1.0` and `@graphql-tools/executor-http@^4.1.0`. The gateway does not opt in to raw HTTP responses.
