---
'@graphql-hive/gateway-runtime': minor
---

Add the experimental `__experimental__rawForward` option for the stitching runtime. When a single subgraph can answer an entire query, the gateway checks the response bytes against the selection and schema before forwarding them. Ineligible operations and responses use regular execution. The option defaults to off.
