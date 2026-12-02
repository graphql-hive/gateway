---
'@graphql-hive/gateway': patch
---

Forked workers on Linux listen with `reusePort`

With `--fork`, every worker on Linux listens on its own socket and the kernel spreads the connections across them, instead of the primary process accepting every connection and handing it over to a worker. It costs less CPU, the more so the more connections clients open. Other platforms keep the primary handing them over.
