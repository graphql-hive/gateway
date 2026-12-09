---
'@graphql-hive/router-runtime': minor
'@graphql-hive/gateway-runtime': patch
---

Write Router Runtime Responses From Subgraph Bytes

For supported queries, the router runtime merges subgraph response bytes on a response tape and writes the projected response directly from those bytes. Plans that use entity reuse, context variables, rewrites, or other unsupported features still run on parsed objects. Subgraph errors retain their service names and error codes on either path.
