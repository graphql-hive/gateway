---
'@graphql-hive/gateway-runtime': patch
---

Keep WebSocket upgrade request headers separate from the client initialization payload. `context.headers` now only contains the upgrade request headers; read `connection_init` payload values from `context.connectionParams`. For example, transport interpolations like `{context.headers.authorization}` that relied on the init payload should use `{context.connectionParams.authorization}` instead. Values such as the client name and version for usage reporting, or rate limiting identifiers, are no longer picked up from the init payload.
