---
'@graphql-hive/router-runtime': patch
---

Keep queries with custom scalars on the response tape

A plan with custom scalars, like a JSON scalar, used to run on parsed objects. The tape now writes a custom scalar's bytes as they are. Plans where two fetches bring the same custom scalar still run on parsed objects, because the later value replaces the earlier one there instead of merging into it.
