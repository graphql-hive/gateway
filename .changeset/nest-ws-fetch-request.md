---
'@graphql-hive/nestjs': patch
---

Put a fetch `request` in the context of graphql-ws operations

The driver's graphql-ws context had only `req` and `socket`, so anything reading `context.request` failed for WebSocket operations. With the logger at `debug`, for example, Yoga's "Processing GraphQL Parameters" line reads `request.url`, and every WebSocket operation failed with `Cannot read properties of undefined (reading 'url')`. The context now includes `request`, as it does in the gateway's own Node server.
