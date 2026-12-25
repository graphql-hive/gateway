---
'@graphql-hive/gateway-runtime': patch
---

Don't wait for another retry delay after the last upstream try

With `upstreamRetry` on, when the last try failed, the gateway waited one more retry delay (or the time from the `Retry-After` header) before returning the error, even though no try followed. Now it returns the result right away. `shouldRetry` is also no longer called after the last try.

Closes [#2874](https://github.com/graphql-hive/gateway/issues/2874)
