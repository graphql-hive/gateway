---
'@graphql-hive/gateway': minor
---

Send Subgraph Requests With Undici On Node.js

When `fetchAPI.fetch` is unset, the CLI uses undici's `request` for HTTP(S) subgraph requests with string or byte bodies. It handles compression, redirects, and streaming responses. Requests outside that path use `@whatwg-node/fetch`, and Bun uses its own fetch.
