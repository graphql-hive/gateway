---
'@graphql-hive/gateway-runtime': patch
---

Upstream timeout errors are now masked like other unexpected errors when error masking is enabled. With masking disabled they still include the `GATEWAY_TIMEOUT` code and the upstream request and response details.
