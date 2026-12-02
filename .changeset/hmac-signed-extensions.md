---
'@graphql-mesh/hmac-upstream-signature': minor
---

Include request extensions and the operation name in the signed payload

The signature now covers the request `extensions` and the `operationName` in addition to the query and variables, and is created right before the subgraph request is sent, so extensions added by other plugins are included. The default serializers `defaultExecutionRequestSerializer` and `defaultParamsSerializer` accept the extension name as an optional second argument.

Signatures are not compatible across versions for requests that carry extensions or an operation name, so the gateway and the subgraphs using this plugin have to be upgraded together.
