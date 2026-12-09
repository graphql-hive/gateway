---
'@graphql-hive/gateway': minor
'@graphql-hive/gateway-runtime': minor
'@graphql-hive/router-runtime': patch
'@graphql-hive/plugin-aws-sigv4': patch
'@graphql-hive/gateway-testing': patch
---

Upgrade to Mesh v2 and the latest Stitching dependencies

- Hive Gateway now runs on the new Stitching Runtime
- The connector directives `@connect` and `@source` automatically resolve to `@graphql-mesh/transport-connect`
- Subgraph mode (`serveSubgraph`) now builds the executable schema with Mesh `buildSubgraphSchema` from `@graphql-mesh/subgraph`, covering Connect directives, `@source` transforms, Federation `_entities` / `_service`, `@lookup` and pubsub
- The legacy `logger` wrapper has been dropped since Mesh v2 no longer needs it
- Federation `@fromContext` is now supported by the Stitching Runtime

## Migration steps for operators

1. Raise Node to `>=22.18.0`.

2. Replace REST transport with Connect.

   Before:

   ```ts
   import transportRest from '@graphql-mesh/transport-rest';

   defineConfig({
     transports: {
       rest: transportRest,
     },
   });
   ```

   After:

   ```ts
   import transportConnect from '@graphql-mesh/transport-connect';

   defineConfig({
     transports: {
       connect: transportConnect,
     },
   });
   ```

   In composed SDL, replace `kind: "rest"` transport entries with `kind: "connect"`.

3. Recompose Mesh OpenAPI / REST-family subgraphs with compose-cli 2.x so SDL uses Connect `@connect` / `@source` instead of the old REST transport shapes.

4. Move pubsub directive `@link` imports.

   Before: `https://specs.graphql-mesh.dev/core/v0.1` (or other core/v0.1 pubsub stamps)

   After: `https://specs.graphql-mesh.dev/pubsub/v0.1`

5. Regenerate composed SDL (no `@extraSchemaDefinitionDirective` packing). `restoreExtraDirectives` remains a no-op for compatibility.

6. Prefer `@resolveTo(subgraph:, coordinate:, args:)` with `$this` / `$batch` JSONSelection. Keep `@merge` for list/batch Type Merging; use Federation `@lookup` / `@is` / `@internal` for single-object Query entity entries when you own the SDL.

Closes #2812
