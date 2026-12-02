---
'@graphql-hive/router-runtime': minor
---

Copy entities already in the response when the handler is given `entityReuse`

Like Hive Router's `traffic_shaping.entity_reuse`, the query planner plans entity reuse and the Hive Router runtime copies the fields of an entity already in the response instead of sending it to the subgraph again. A fetch with nothing left to send isn't sent. It needs a `@graphql-hive/router-query-planner` that emits `entityReuse`, and the gateway option comes once `@graphql-mesh/fusion-runtime` passes it to the handler.
