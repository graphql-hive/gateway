---
'@graphql-hive/gateway': minor
'@graphql-hive/gateway-runtime': minor
'@graphql-hive/router-runtime': patch
'@graphql-hive/plugin-aws-sigv4': patch
'@graphql-hive/gateway-testing': patch
---

Upgrade Mesh runtime dependencies to Mesh v2.

Hive Gateway now depends on `@graphql-mesh/fusion-runtime@^3.0.2`, `@graphql-mesh/subgraph@^0.1.2`, the matching `@graphql-tools/{federation,stitch,delegate}` majors (and their patch republishes), and `@graphql-mesh/transport-connect` instead of `@graphql-mesh/transport-rest`. Node engines are aligned to `>=22.18.0`.

Subgraph mode (`serveSubgraph`) builds the executable schema via Mesh `@graphql-mesh/subgraph` `buildSubgraphSchema` (Connect `processDirectives`, Mesh `@source` transforms, Federation `_entities` / `_service`, `@lookup`, pubsub) instead of hand-rolling Connect transport-entry seeding.

The Mesh / stitching runtime now exercises Federation `@context` / `@fromContext` the same way the Hive Router runtime already did (see `packages/runtime/tests/fromContext.spec.ts`). `maxAliasesPerRequest` remains Router-runtime only.

Migration notes for operators:

- Raise Node to `>=22.18.0`.
- Replace any explicit `@graphql-mesh/transport-rest` / `kind: "rest"` wiring with `@graphql-mesh/transport-connect` / `kind: "connect"` and recompose Mesh OpenAPI / REST-family subgraphs with Mesh compose-cli 2.x so SDL uses Apollo Connectors `@connect` / `@source`.
- Pubsub directives must be imported from `https://specs.graphql-mesh.dev/pubsub/v0.1` (not `core/v0.1`). Recompose Mesh SDL that still stamps core/v0.1 pubsub imports.
- `@extraSchemaDefinitionDirective` packing is no longer emitted by Mesh composition; regenerate composed SDL. `restoreExtraDirectives` remains a no-op for compatibility.
- `@resolveTo` hops are planned by the stitch backbone; gateway `serveSubgraph` only merges additional typeDefs through `handleResolveToDirectives` and relies on Mesh `buildSubgraphSchema` for transport / Federation wiring.
- Prefer Mesh core/v0.1 short names for `@resolveTo`: `subgraph`, `coordinate`, `args` (with `$this` / `$batch` JSONSelection). Keep `@merge` for list/batch Type Merging entry fields; use Federation `@lookup` / `@is` / `@internal` for single-object Query entity entries when you own the SDL.
- Pin `@graphql-mesh/fusion-composition` to `^0.12.2` so compose-cli picks up Mesh #10073 Connect selection aliases (`authorId: author_id`) after naming-convention renames.
- OpenTelemetry e2e starts NodeSDK before importing `@graphql-hive/gateway`. With latest `@graphql-tools/executor-graphql-ws` and full Node auto-instrumentation, Mesh success traces stay at 23 spans with Hive HTTP roots; router success traces export 26 spans without `POST /graphql` / `graphql.operation` roots (assert via `graphql.execute`).
