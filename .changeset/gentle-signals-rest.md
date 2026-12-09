---
'@graphql-hive/signal': minor
---

Deduplicate Combined Abort Signals

`abortSignalAny` skips duplicate signals and signals already followed by another input. `disposeAbortSignal` removes the listeners from a combined signal when its work is done.
