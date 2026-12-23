---
'@graphql-hive/gateway-runtime': minor
---

Keep the `GATEWAY_TIMEOUT` error code when masking upstream timeout errors

Clients can tell upstream timeouts apart from internal failures again. The error message and the upstream request and response details stay masked.

Closes #2866
