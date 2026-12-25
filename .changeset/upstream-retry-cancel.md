---
'@graphql-hive/gateway-runtime': patch
---

Stop upstream retries when the client cancels the request

With `upstreamRetry` on, a cancelled request stayed in the gateway until all of its retry delays had run. Now a cancelled request isn't retried anymore, and a retry delay that has already started ends right away.

Closes [#2873](https://github.com/graphql-hive/gateway/issues/2873)
