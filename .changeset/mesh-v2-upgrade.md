---
'@graphql-hive/gateway': minor
'@graphql-hive/gateway-runtime': minor
'@graphql-hive/router-runtime': patch
'@graphql-hive/plugin-aws-sigv4': patch
'@graphql-hive/gateway-testing': patch
---

Upgrade Mesh runtime dependencies to Mesh v2.

Hive Gateway now depends on `@graphql-mesh/fusion-runtime@^3.0.1`, `@graphql-mesh/subgraph@^0.1.1`, the matching `@graphql-tools/{federation,stitch,delegate}` majors (and their patch republishes), and `@graphql-mesh/transport-connect` instead of `@graphql-mesh/transport-rest`. Node engines are aligned to `>=22.18.0`.

Subgraph mode (`serveSubgraph`) builds the executable schema via Mesh `@graphql-mesh/subgraph` `buildSubgraphSchema` (Connect `processDirectives`, Mesh `@source` transforms, Federation `_entities` / `_service`, `@lookup`, pubsub) instead of hand-rolling Connect transport-entry seeding.

The Mesh / stitching runtime now exercises Federation `@context` / `@fromContext` the same way the Hive Router runtime already did (see `packages/runtime/tests/fromContext.spec.ts`). `maxAliasesPerRequest` remains Router-runtime only.

Migration notes for operators:

- Raise Node to `>=22.18.0`.
- Replace any explicit `@graphql-mesh/transport-rest` / `kind: "rest"` wiring with `@graphql-mesh/transport-connect` / `kind: "connect"` and recompose Mesh OpenAPI / REST-family subgraphs with Mesh compose-cli 2.x so SDL uses Apollo Connectors `@connect` / `@source`.
- Pubsub directives must be imported from `https://specs.graphql-mesh.dev/pubsub/v0.1` (not `core/v0.1`). Recompose Mesh SDL that still stamps core/v0.1 pubsub imports.
- `@extraSchemaDefinitionDirective` packing is no longer emitted by Mesh composition; regenerate composed SDL. `restoreExtraDirectives` remains a no-op for compatibility.
- `@resolveTo` hops are planned by the stitch backbone; gateway `serveSubgraph` only merges additional typeDefs through `handleResolveToDirectives` and relies on Mesh `buildSubgraphSchema` for transport / Federation wiring.

Known Mesh regressions (ardatan/graphql-mesh#9860, no Mesh changeset; Gateway keeps pre-upgrade assertions):

- Cross-client upstream inflight dedupe (Gateway #2717) is broken: `transport-http` arity-gates `deduplicateInflightRequestsPerContext`, and `executor-http` keys inflight by AbortSignal.
- Upstream error extensions omit `request.body` unless `exposeHTTPDetailsInExtensions` is set; 4.0.0 always included it on errors.
- Naming-convention `rewriteExpr` rewrites both sides of `@connect(selection:)` picks (`author_id` → `authorId` instead of `authorId: author_id`).
