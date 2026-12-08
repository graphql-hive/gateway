---
'@graphql-hive/gateway-runtime': patch
---

Clear the upstream timeout when a subgraph executor returns synchronously

With `upstreamCancellation` enabled, a subgraph call made after the client has disconnected gets a synchronous result from the HTTP executor. `useUpstreamTimeout` returned that result without clearing its timer, so when the timeout elapsed it rejected a promise nothing handled, and Node exited with an unhandled rejection.
