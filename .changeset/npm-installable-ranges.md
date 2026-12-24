---
'@graphql-hive/gateway': patch
'@graphql-hive/gateway-runtime': patch
'@graphql-hive/router-runtime': patch
'@graphql-hive/plugin-opentelemetry': patch
'@graphql-mesh/plugin-prometheus': patch
---

Make `npm install` work again

The last releases depended on `"@graphql-mesh/utils": "npm:0.108.5"` and similar. npm reads this as an alias to a package named `0.108.5` and the install failed with a 404. The dependencies are regular ranges again, like `^0.108.5`.
