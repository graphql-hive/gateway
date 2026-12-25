# @graphql-hive/router-runtime

## 2.1.5
### Patch Changes



- [#2871](https://github.com/graphql-hive/gateway/pull/2871) [`c8c5814`](https://github.com/graphql-hive/gateway/commit/c8c58146d215f216f79ba6dc69a7fbb17c605a35) Thanks [@Urigo](https://github.com/Urigo)! - Make `npm install` work again
  
  The last releases depended on `"@graphql-mesh/utils": "npm:0.108.5"` and similar. npm reads this as an alias to a package named `0.108.5` and the install failed with a 404. The dependencies are regular ranges again, like `^0.108.5`.


- [#2876](https://github.com/graphql-hive/gateway/pull/2876) [`f920ffd`](https://github.com/graphql-hive/gateway/commit/f920ffdd430cb21e621a55756062ba344a8652ef) Thanks [@denebot](https://github.com/apps/denebot)! - Update important dependencies
  
  ### Security
  
  - Fix four denial of service vulnerabilities in WebSocket handling by updating `ws` to `8.23.4` ([GHSA-rx28-c24h-x234](https://github.com/websockets/ws/security/advisories/GHSA-rx28-c24h-x234), [GHSA-w7p6-25gg-jppr](https://github.com/websockets/ws/security/advisories/GHSA-w7p6-25gg-jppr), [GHSA-8862-65x6-997w](https://github.com/websockets/ws/security/advisories/GHSA-8862-65x6-997w), [GHSA-25qv-j4h4-x525](https://github.com/websockets/ws/security/advisories/GHSA-25qv-j4h4-x525))
  - Escape line breaks and quotes in the field names and filenames of multipart requests (`@whatwg-node/node-fetch@0.9.6`)
  
  ### Rate limiting
  
  - Set different limits for the same field with a repeatable `@rateLimit` and the new `when`, `whenFn`, `skipIf`, `skipIfFn` and `maxFn` options. The first matching rule wins (`@graphql-mesh/plugin-rate-limit@0.112.1`)
  - A limit set on an interface field is one quota shared by all types that implement the interface. A limit on an implementing type applies on top and cannot loosen it. Check your limits if you rate limit interface fields
  
  ### Subscriptions and streaming
  
  - Close the subscription source when a client cancels an SSE or multipart response before the stream starts (`graphql-yoga@6.2.1`)
  - Release the resources of a streaming response when the client disconnects before the response is ready (`@whatwg-node/server@0.13.4`)
  - Stop sending WebSocket subscription events after the client completes the subscription, and let clients safely re-use the id of a completed operation (`graphql-ws@6.5.0`)
  
  ### Subgraph requests
  
  - Keep the subgraph error messages, paths and extension codes when a nested field fails after its parent is nulled, or when resolving an entity from another subgraph fails (`@graphql-tools/stitch@12.0.16`)
  - Resolve entity fields from another subgraph when the query only selects an aliased `__typename` (`@graphql-tools/stitch@12.0.16`)
  - Custom `Accept` and `Content-Type` subgraph headers replace the defaults regardless of their casing, instead of being sent twice (`@graphql-tools/executor-http@4.1.3`)
  
  ### OpenTelemetry
  
  - Wait for all processors and exporters to finish on shutdown, even if one of them fails, so less telemetry is lost (`@opentelemetry/sdk-node@0.303.0`)
  - Skip invalid gRPC headers in the `OTEL_EXPORTER_OTLP_*HEADERS` environment variables instead of failing on startup (`@opentelemetry/exporter-trace-otlp-grpc@0.303.0`)
  - Ignore incoming `traceparent` headers longer than 256 characters and `tracestate` headers longer than 2048 characters (`@opentelemetry/core@3.2.0`)

## 2.1.4
### Patch Changes



- [#2867](https://github.com/graphql-hive/gateway/pull/2867) [`fda4c9d`](https://github.com/graphql-hive/gateway/commit/fda4c9d780672d604e50415464e4ddfbf28228c0) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Add the missing `path` to errors of failed subgraph requests, like upstream timeouts

## 2.1.3
### Patch Changes



- [#2845](https://github.com/graphql-hive/gateway/pull/2845) [`07f6901`](https://github.com/graphql-hive/gateway/commit/07f69016ea61897fbb6c7ceaf9503dd956998371) Thanks [@ardatan](https://github.com/ardatan)! - Update Mesh-published workspace dependencies (`@graphql-mesh/*`, `@omnigraph/*`, and Mesh-owned `@graphql-tools/*`) to the latest age-gate eligible releases, including `@graphql-tools/stitch@12.0.14`, `@graphql-tools/federation@6.0.15`, `@graphql-mesh/fusion-runtime@3.0.15`, and `@graphql-mesh/incontext-sdk-codegen@0.4.15` (stitch reentry back-edge keeps nested User.reviews; utils remains `@graphql-mesh/utils@0.108.5`).

## 2.1.2
### Patch Changes



- [#2839](https://github.com/graphql-hive/gateway/pull/2839) [`003bbea`](https://github.com/graphql-hive/gateway/commit/003bbea01e173445e0126376a5412eeca3a41275) Thanks [@jhonDoe15](https://github.com/jhonDoe15)! - Keep queries with custom scalars on the response tape
  
  A plan with custom scalars, like a JSON scalar, used to run on parsed objects. The tape now writes a custom scalar's bytes as they are. Plans where two fetches bring the same custom scalar still run on parsed objects, because the later value replaces the earlier one there instead of merging into it.

## 2.1.1
### Patch Changes



- [#2832](https://github.com/graphql-hive/gateway/pull/2832) [`0152308`](https://github.com/graphql-hive/gateway/commit/015230816bac11f0f227136fb0686779163294e1) Thanks [@ardatan](https://github.com/ardatan)! - Update Mesh-published workspace dependencies (`@graphql-mesh/*`, `@omnigraph/*`, and Mesh-owned `@graphql-tools/*`) to the latest age-gate eligible releases. Pin `@apollo/gateway` to `2.14.4` so the in-process federation bench keeps working under GraphQL 17.

## 2.1.0
### Minor Changes



- [#2816](https://github.com/graphql-hive/gateway/pull/2816) [`0a677b2`](https://github.com/graphql-hive/gateway/commit/0a677b27df82112632b4cf998ef29b05ad37790f) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Reuse Entities From Earlier Fetches
  
  Use `createUnifiedGraphHandler({ entityReuse: true })` from `@graphql-hive/router-runtime` to copy eligible entity fields from earlier fetches and omit redundant subgraph requests. The option is off by default and requires a `@graphql-hive/router-query-planner` version that emits entity reuse metadata.
  
  When using the Hive Router runtime through the Gateway CLI, set `HIVE_ROUTER_RUNTIME_ENTITY_REUSE=1` to enable entity reuse for the CLI's router handler.


- [#2821](https://github.com/graphql-hive/gateway/pull/2821) [`fbb314a`](https://github.com/graphql-hive/gateway/commit/fbb314a7a8de3c968241e1d2a357a153f2ef962f) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Write Router Runtime Responses From Subgraph Bytes
  
  For supported queries, the router runtime merges subgraph response bytes on a response tape and writes the projected response directly from those bytes. Plans that use entity reuse, context variables, rewrites, or other unsupported features still run on parsed objects. Subgraph errors retain their service names and error codes on either path.

### Patch Changes



- [#2816](https://github.com/graphql-hive/gateway/pull/2816) [`0a677b2`](https://github.com/graphql-hive/gateway/commit/0a677b27df82112632b4cf998ef29b05ad37790f) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Reduce Router Execution Overhead
  
  The router deduplicates entity representations by key, tracks entities in parallel arrays, and compiles response projections once per plan. Subgraph transforms are cached for each schema, and a failed plan is retried on the next request.


- [#2823](https://github.com/graphql-hive/gateway/pull/2823) [`0b24099`](https://github.com/graphql-hive/gateway/commit/0b24099aa7fb645c944368741f78979cf0a158d8) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Upgrade the Mesh and GraphQL Tools dependencies from [Mesh release #10111](https://github.com/ardatan/graphql-mesh/pull/10111), including `@graphql-tools/executor-common@^2.1.0` and `@graphql-tools/executor-http@^4.1.0`. The gateway does not opt in to raw HTTP responses.


- [#2808](https://github.com/graphql-hive/gateway/pull/2808) [`8df54d4`](https://github.com/graphql-hive/gateway/commit/8df54d4b7249b198c4e5d5fb068c69c96153cea2) Thanks [@ardatan](https://github.com/ardatan)! - Upgrade to Mesh v2 and the latest Stitching dependencies
  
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
  
  Closes [#2812](https://github.com/graphql-hive/gateway/issues/2812)

## 2.0.0
### Major Changes



- [#2670](https://github.com/graphql-hive/gateway/pull/2670) [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Drop GraphQL v15 (and older) support. Only GraphQL v16 and v17 are supported now.
  
  Upgrade to `graphql@^16` or `graphql@^17`. Hive Gateway packages require `graphql@^16.9.0` or later.
  
  `@graphql-tools/stitch` no longer reads legacy `#` comment descriptions (`commentDescriptions`, removed in GraphQL v16) from type definitions; use string descriptions (`"""..."""`) instead.


- [#2670](https://github.com/graphql-hive/gateway/pull/2670) [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Drop Node.js 20 support. The minimum supported Node.js version is now 22.15.0.
  
  Upgrade to Node.js 22.15.0 or later.

### Minor Changes



- [#2768](https://github.com/graphql-hive/gateway/pull/2768) [`abde25d`](https://github.com/graphql-hive/gateway/commit/abde25d02f1cf0494210121b0aa6426513ac90e3) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Run every subgraph fetch as soon as the fetches it needs data from are done
  
  The query plan now says which fetches each fetch waits for, so a fetch no longer waits for unrelated siblings. In `{ topProducts { inStock reviews { author { name } } } }`, the authors are fetched as soon as the reviews arrive, even when the stock is still loading.
  
  The router runtime also takes the entity keys, the possible types of abstract types and the shape of the response straight from the query planner, instead of working them out from the supergraph for every request.
  
  `@fromContext` fetches now respect a configurable alias limit. Such a fetch sends one aliased `_entities` field per group of distinct context values, so a subgraph that caps the aliases of an operation could reject it. With `maxAliasesPerRequest` the groups are split into as many requests as it takes to stay within the limit, like the Hive Router's `traffic_shaping` `max_aliases_per_request` does. There is no limit by default. Requests to a subgraph with a limit are not batched, because batching would merge the split requests back into one.
  
  ```ts
  import { defineConfig } from '@graphql-hive/gateway';
  
  export const gatewayConfig = defineConfig({
    // at most 15 aliases per request, and 4 for the accounts subgraph
    maxAliasesPerRequest: { '*': 15, accounts: 4 },
    // or the same limit for all subgraphs
    // maxAliasesPerRequest: 15,
  });
  ```
  
  The query planner decides how many groups go in one request now. Contextual arguments that are non-null are still fetched with one request per group.
  
  Other changes you may notice:
  
  - Query plans exposed through `onQueryPlan`, `extensions.queryPlan` and the shared query plan cache now include the shape of the response (`projection`), the `id` and `dependsOn` of every fetch, and the `completes` of every batch fetch.
  - Query plans in the shared cache are now kept per query planner version and alias limits. Plans cached by an earlier version or with other limits are not reused, they are planned again.
  - A custom scalar holding an object is replaced as a whole when two subgraphs return it for the same field, instead of being merged.
  - When two subgraphs return the same field, a `null` from one of them no longer overwrites the value from the other.


- [#2703](https://github.com/graphql-hive/gateway/pull/2703) [`4d59e51`](https://github.com/graphql-hive/gateway/commit/4d59e515c1134dc5bc68930aac85a64b109dd331) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Support Federation `@context` and `@fromContext`
  
  Contextual arguments are resolved for every entity from the ancestor setting the context and sent to the subgraph as variables. Entities whose ancestors hold different values are grouped by those values, and all groups are sent in one request using an aliased `_entities` field per group. Contextual arguments that are non-null are fetched with one request per group instead.
  
  Requires `@graphql-hive/router-query-planner` v0.0.51 or later, which plans `@fromContext` fields.

### Patch Changes



- [#2768](https://github.com/graphql-hive/gateway/pull/2768) [`abde25d`](https://github.com/graphql-hive/gateway/commit/abde25d02f1cf0494210121b0aa6426513ac90e3) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Respond like the default handler to bad variables and failed subgraph requests, and send the operation name to subgraphs
  
  A variable that can't be coerced, like a string for an `Int` or an `@oneOf` input with two keys, is now responded to with HTTP 400 instead of 200.
  
  When every fetch of an operation failed, like when the connection to the subgraph dropped, the response now has `data` with the failed fields set to `null`, and HTTP 200, instead of no `data` and HTTP 500.
  
  The subgraph operations are named after the client's operation, and the name is sent as the `operationName` to the subgraph, like with the default handler. For `query Orders { orders }`, the subgraph receives `query Orders{orders}` with `"operationName": "Orders"`, which also shows up in the subgraph metrics and traces instead of `Anonymous`.
  
  Closes [#2773](https://github.com/graphql-hive/gateway/issues/2773)


- [#2753](https://github.com/graphql-hive/gateway/pull/2753) [`e30a911`](https://github.com/graphql-hive/gateway/commit/e30a91193e53ea685c47adcc6226767bd594192e) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Execute query plans of `@graphql-hive/router-query-planner` v0.0.53
  
  ### Fetches under `@include` and `@skip`
  
  Query plans have no `Condition` nodes. The `@include`/`@skip` around a fetch and on its fields are in the optional `runIf` of the fetch, and of every alias of a `BatchFetch`. A fetch whose conditions don't hold is not sent, and a batch alias whose conditions don't hold sends no representations. A batch with every alias off is not sent at all.
  
  A query plan without a node, when no fetch can ever run, responds with empty data instead of failing.
  
  ### Aliased required fields
  
  A required field the planner fetched under an internal alias is read only from that alias. When it's missing, whatever the client selected under the field's name is not sent in its place.
  
  ### Entities with a missing required field
  
  An entity is left out of an entity call only when it has none of its keys in that subgraph. A required field it misses, like one whose subgraph returned `null` for the entity, is sent as `null`. An entity keyed by `@key(fields: "__typename")` alone is no longer dropped when its required field is missing.
  
  An object inside a representation that misses a selected field is sent as `null`, and a list item with nothing to send keeps its place as `null`.
  
  ### Error paths
  
  Error paths stop at the closest field the client asked for. A path into a field the gateway fetched for itself, like a `@requires` field or `_entities`, is cut there, and an error with no such field has no path.


- [#2768](https://github.com/graphql-hive/gateway/pull/2768) [`abde25d`](https://github.com/graphql-hive/gateway/commit/abde25d02f1cf0494210121b0aa6426513ac90e3) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Propagate the `null` of an unresolved entity to the nearest nullable parent
  
  When the subgraph owning an entity can't resolve it and a non-nullable field of the entity was selected, the `null` now goes up to the nearest nullable parent, like with the default handler, instead of stopping at the field referencing the entity.
  
  Closes [#2772](https://github.com/graphql-hive/gateway/issues/2772)
- Updated dependencies [[`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`abde25d`](https://github.com/graphql-hive/gateway/commit/abde25d02f1cf0494210121b0aa6426513ac90e3), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2)]:
  - @graphql-tools/delegate@13.0.0
  - @graphql-tools/executor-common@2.0.0
  - @graphql-tools/federation@5.0.0
  - @graphql-mesh/fusion-runtime@2.0.0
  - @graphql-mesh/transport-common@2.0.0

## 1.6.16
### Patch Changes

- Updated dependencies [[`a0bd5e8`](https://github.com/graphql-hive/gateway/commit/a0bd5e8882d04c1211c244adc991e62bb4e5c369)]:
  - @graphql-tools/delegate@12.3.6
  - @graphql-tools/federation@4.6.7
  - @graphql-mesh/fusion-runtime@1.15.1

## 1.6.15
### Patch Changes

- Updated dependencies [[`5cb2482`](https://github.com/graphql-hive/gateway/commit/5cb2482881397af69c81111f04797ff8adbc12c8)]:
  - @graphql-mesh/fusion-runtime@1.15.0

## 1.6.14
### Patch Changes

- Updated dependencies [[`b180423`](https://github.com/graphql-hive/gateway/commit/b1804230911a8cd047ee0953304469ff4cb6b131), [`ad89e84`](https://github.com/graphql-hive/gateway/commit/ad89e8443b1839e79fa6c34a0347a2f3c67d3ec2)]:
  - @graphql-tools/delegate@12.3.5
  - @graphql-tools/federation@4.6.6
  - @graphql-mesh/fusion-runtime@1.14.2

## 1.6.13
### Patch Changes

- Updated dependencies [[`5e70bc4`](https://github.com/graphql-hive/gateway/commit/5e70bc4a40a265ef5750fcd4b695474627d3bc46)]:
  - @graphql-mesh/fusion-runtime@1.14.1

## 1.6.12
### Patch Changes

- Updated dependencies [[`c3d7794`](https://github.com/graphql-hive/gateway/commit/c3d77944aea67b53a18cd3688dc3a5dd6aae75be)]:
  - @graphql-mesh/fusion-runtime@1.14.0
  - @graphql-mesh/transport-common@1.1.3

## 1.6.11
### Patch Changes

- Updated dependencies [[`3e0a896`](https://github.com/graphql-hive/gateway/commit/3e0a896cf110d8a6290e20b10b6865813301f5ca)]:
  - @graphql-tools/delegate@12.3.4
  - @graphql-tools/federation@4.6.5
  - @graphql-mesh/fusion-runtime@1.13.5

## 1.6.10
### Patch Changes



- [`e288224`](https://github.com/graphql-hive/gateway/commit/e28822460e2189e3b1e112bf2ad9072d68c01f90) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^12.1.0` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/12.1.0) (from `^12.0.1`, in `dependencies`)
- Updated dependencies [[`e288224`](https://github.com/graphql-hive/gateway/commit/e28822460e2189e3b1e112bf2ad9072d68c01f90)]:
  - @graphql-tools/delegate@12.3.3
  - @graphql-tools/executor-common@1.1.1
  - @graphql-tools/federation@4.6.4
  - @graphql-mesh/fusion-runtime@1.13.4
  - @graphql-mesh/transport-common@1.1.2

## 1.6.9
### Patch Changes

- Updated dependencies [[`cc5870d`](https://github.com/graphql-hive/gateway/commit/cc5870de856effe1e277b79ee2cd87bd046179a2)]:
  - @graphql-mesh/fusion-runtime@1.13.3
  - @graphql-tools/federation@4.6.3

## 1.6.8
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/delegate@12.3.2
  - @graphql-mesh/fusion-runtime@1.13.2
  - @graphql-tools/federation@4.6.2

## 1.6.7
### Patch Changes



- [#2699](https://github.com/graphql-hive/gateway/pull/2699) [`a3d8baf`](https://github.com/graphql-hive/gateway/commit/a3d8bafc8602845b71423bdaea780b2406ab47f2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Skip computing the query plan cache key on in-memory plan cache hits when the supergraph has no progressive override
  
  The native `computeCacheKey` call scales with the size of the query and was running on every request, even when the plan for the document was already cached.
  
  Closes [#2655](https://github.com/graphql-hive/gateway/issues/2655)


- [#2698](https://github.com/graphql-hive/gateway/pull/2698) [`90b8c46`](https://github.com/graphql-hive/gateway/commit/90b8c461dbf9f6c41d608d4697b64630db612074) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Null out unresolved entities selected through fragments, report non-nullable field errors and keep list indices in entity error paths
  
  When the subgraph owning an entity could not resolve it (`__resolveReference` returned `null` or threw) and its fields were selected through an inline or named fragment, the entity was returned as `{}` or `{ "__typename": ... }` instead of `null`. A missing non-nullable field inside a fragment now nulls the parent, the same as without a fragment.
  
  A missing non-nullable field now also reports a `Cannot return null for non-nullable field` error, unless an upstream error already covers that path.
  
  When the subgraph reports a failed `_entities` field without an entity index, the error is now relocated to every affected entity path including the list indices, instead of a path without them.
  
  Closes [#2658](https://github.com/graphql-hive/gateway/issues/2658)
- Updated dependencies [[`aabe28a`](https://github.com/graphql-hive/gateway/commit/aabe28a87cc4e85f590bbf4340a9c8700d544223), [`a558eea`](https://github.com/graphql-hive/gateway/commit/a558eeae3c94deb60d40f98232b9d4d82ae9d9a1)]:
  - @graphql-tools/delegate@12.3.1
  - @graphql-tools/federation@4.6.1
  - @graphql-mesh/fusion-runtime@1.13.1

## 1.6.6
### Patch Changes

- Updated dependencies [[`127576a`](https://github.com/graphql-hive/gateway/commit/127576a9e823cd2425c69432166a175464882b7f), [`befdb8e`](https://github.com/graphql-hive/gateway/commit/befdb8e3e352650c9f6c4e5fbeadfcf3615ee6ae), [`cd30482`](https://github.com/graphql-hive/gateway/commit/cd30482174173564e7a292f36b8dd12cc7cfab59)]:
  - @graphql-tools/delegate@12.3.0
  - @graphql-tools/federation@4.6.0
  - @graphql-mesh/fusion-runtime@1.13.0
  - @graphql-mesh/transport-common@1.1.1

## 1.6.5
### Patch Changes



- [`a934fcf`](https://github.com/graphql-hive/gateway/commit/a934fcf80ac70cf9b427a5f815b8ffc616b56b42) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Bump Rust QP with planner and caching improvements

## 1.6.4
### Patch Changes

- Updated dependencies [[`abf4091`](https://github.com/graphql-hive/gateway/commit/abf40919725f57d81ede935bee27a7b408e7d99b)]:
  - @graphql-tools/delegate@12.2.1
  - @graphql-tools/federation@4.5.3
  - @graphql-mesh/fusion-runtime@1.12.3

## 1.6.3
### Patch Changes



- [`9b4d72d`](https://github.com/graphql-hive/gateway/commit/9b4d72dfaa8da239b6025ecd5fcbc414e13104f9) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Rust Query Planner Stability and Accuracy Improvements

## 1.6.2
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.5.2
  - @graphql-mesh/fusion-runtime@1.12.2

## 1.6.1
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.5.1
  - @graphql-mesh/fusion-runtime@1.12.1

## 1.6.0
### Minor Changes



- [#2604](https://github.com/graphql-hive/gateway/pull/2604) [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Support GraphQL 16 with @graphql-tools/utils v12
  
  Preserves GraphQL 16 compatibility while upgrading to `@graphql-tools/utils` v12, `@graphql-tools/executor` v2, and the compatible `@graphql-tools/schema` and `@graphql-tools/merge` releases. Consumers now receive consistent resolver and execution request types without conflicts between different GraphQL Tools versions.
  
  Stitched and delegated operations handle the new executor variable result shape correctly, including variables used by directives. Resolver execution also supports the executor's cancellation and asynchronous work helpers while remaining compatible with the GraphQL 16 `GraphQLResolveInfo` API.

### Patch Changes



- [#2604](https://github.com/graphql-hive/gateway/pull/2604) [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/executor@^2.0.1` ↗︎](https://www.npmjs.com/package/@graphql-tools/executor/v/2.0.1) (from `^1.4.13`, in `dependencies`)
  - Updated dependency [`@graphql-tools/utils@^12.0.1` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/12.0.1) (from `^11.0.0`, in `dependencies`)
- Updated dependencies [[`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830), [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830), [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830), [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830), [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830), [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830)]:
  - @graphql-mesh/fusion-runtime@1.12.0
  - @graphql-mesh/transport-common@1.1.0
  - @graphql-tools/delegate@12.2.0
  - @graphql-tools/executor-common@1.1.0
  - @graphql-tools/federation@4.5.0

## 1.5.1
### Patch Changes



- [#2599](https://github.com/graphql-hive/gateway/pull/2599) [`4959645`](https://github.com/graphql-hive/gateway/commit/4959645239276d8827957a27fcfe266cfc54b9c7) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Fix prototype pollution when projecting a field aliased to `__proto__`
  
  Response keys come from client-controlled GraphQL aliases. Projecting a selection set into a plain object made `result['__proto__']` resolve to `Object.prototype`, and the merge branch then assigned attacker-controlled fields onto it - polluting the global prototype for the lifetime of the gateway process.
  
  Projected objects are now created with a `null` prototype, so `__proto__` is treated as an ordinary response key.
- Updated dependencies [[`e5ea5f4`](https://github.com/graphql-hive/gateway/commit/e5ea5f419bb27abe24e6962f07fd98fb886464f7)]:
  - @graphql-tools/federation@4.4.15
  - @graphql-tools/delegate@12.1.4
  - @graphql-mesh/fusion-runtime@1.11.10

## 1.5.0
### Minor Changes



- [#2542](https://github.com/graphql-hive/gateway/pull/2542) [`48e4ab3`](https://github.com/graphql-hive/gateway/commit/48e4ab36ac50dbd29c4855bb8087989b128e4351) Thanks [@dotansimha](https://github.com/dotansimha)! - ### Support remote cache for `router-runtime`
  
  The (remote) `cache` provided for the gateway is now used also to store query plans object created by the Router (Rust) runtime.

### Patch Changes



- [#2542](https://github.com/graphql-hive/gateway/pull/2542) [`48e4ab3`](https://github.com/graphql-hive/gateway/commit/48e4ab36ac50dbd29c4855bb8087989b128e4351) Thanks [@dotansimha](https://github.com/dotansimha)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.44` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.44) (from `^0.0.38`, in `dependencies`)
  - Added dependency [`@whatwg-node/fetch@^0.10.13` ↗︎](https://www.npmjs.com/package/@whatwg-node/fetch/v/0.10.13) (to `dependencies`)


- [#2542](https://github.com/graphql-hive/gateway/pull/2542) [`48e4ab3`](https://github.com/graphql-hive/gateway/commit/48e4ab36ac50dbd29c4855bb8087989b128e4351) Thanks [@dotansimha](https://github.com/dotansimha)! - ### Improve cache key calculation
  
  The router-runtime package now uses a native hash mechanism, provided by the Rust runtime, instead of using the operationName for the cache key. This ensure a more robust caching.
- Updated dependencies [[`48e4ab3`](https://github.com/graphql-hive/gateway/commit/48e4ab36ac50dbd29c4855bb8087989b128e4351)]:
  - @graphql-mesh/fusion-runtime@1.11.9

## 1.4.25
### Patch Changes

- Updated dependencies [[`eb6569b`](https://github.com/graphql-hive/gateway/commit/eb6569b3ee21bdc16c67c6d356101e66e206d520)]:
  - @graphql-tools/federation@4.4.14
  - @graphql-tools/delegate@12.1.3
  - @graphql-mesh/fusion-runtime@1.11.8

## 1.4.24
### Patch Changes



- [#2549](https://github.com/graphql-hive/gateway/pull/2549) [`091fcd2`](https://github.com/graphql-hive/gateway/commit/091fcd282af0842d24cdb994c8e0a0d635e8c1e2) Thanks [@dotansimha](https://github.com/dotansimha)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/utils@^0.107.1` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.107.1) (from `^0.104.38`, in `dependencies`)
- Updated dependencies [[`091fcd2`](https://github.com/graphql-hive/gateway/commit/091fcd282af0842d24cdb994c8e0a0d635e8c1e2), [`091fcd2`](https://github.com/graphql-hive/gateway/commit/091fcd282af0842d24cdb994c8e0a0d635e8c1e2), [`af2cccb`](https://github.com/graphql-hive/gateway/commit/af2cccb7150db504ce42ab6b463166341377614f)]:
  - @graphql-mesh/fusion-runtime@1.11.7
  - @graphql-mesh/transport-common@1.0.21
  - @graphql-tools/delegate@12.1.2
  - @graphql-tools/federation@4.4.13

## 1.4.23
### Patch Changes



- [#2532](https://github.com/graphql-hive/gateway/pull/2532) [`ae78edc`](https://github.com/graphql-hive/gateway/commit/ae78edcb39700415a5df2a90a5ffb69024cd63ab) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Preserve complete GraphQL error paths returned by subgraphs when executing router query plans, including aliases, list indices, and nested fields

## 1.4.22
### Patch Changes

- Updated dependencies [[`530eca8`](https://github.com/graphql-hive/gateway/commit/530eca85a7745d53145ced209b6b2ce4b3798e1c), [`530eca8`](https://github.com/graphql-hive/gateway/commit/530eca85a7745d53145ced209b6b2ce4b3798e1c)]:
  - @graphql-mesh/fusion-runtime@1.11.6
  - @graphql-mesh/transport-common@1.0.20

## 1.4.21
### Patch Changes

- Updated dependencies [[`9ff0daf`](https://github.com/graphql-hive/gateway/commit/9ff0dafdfaa1db829dbde2c28e98c78e47fc7b24)]:
  - @graphql-tools/delegate@12.1.1
  - @graphql-tools/federation@4.4.12
  - @graphql-mesh/fusion-runtime@1.11.5

## 1.4.20
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.4.11
  - @graphql-mesh/fusion-runtime@1.11.4

## 1.4.19
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/transport-common@1.0.19
  - @graphql-mesh/fusion-runtime@1.11.3

## 1.4.18
### Patch Changes



- [#2473](https://github.com/graphql-hive/gateway/pull/2473) [`6f2c3b6`](https://github.com/graphql-hive/gateway/commit/6f2c3b64b05f6ba17928fd098915c2167f3daedc) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/utils@^0.104.38` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.104.38) (from `^0.104.36`, in `dependencies`)
- Updated dependencies [[`6f2c3b6`](https://github.com/graphql-hive/gateway/commit/6f2c3b64b05f6ba17928fd098915c2167f3daedc), [`6f2c3b6`](https://github.com/graphql-hive/gateway/commit/6f2c3b64b05f6ba17928fd098915c2167f3daedc), [`6f2c3b6`](https://github.com/graphql-hive/gateway/commit/6f2c3b64b05f6ba17928fd098915c2167f3daedc), [`6f2c3b6`](https://github.com/graphql-hive/gateway/commit/6f2c3b64b05f6ba17928fd098915c2167f3daedc)]:
  - @graphql-mesh/fusion-runtime@1.11.2
  - @graphql-tools/delegate@12.1.0
  - @graphql-mesh/transport-common@1.0.18
  - @graphql-tools/federation@4.4.10

## 1.4.17
### Patch Changes

- Updated dependencies [[`8a08de3`](https://github.com/graphql-hive/gateway/commit/8a08de36be598f975ba500a28a9bd9710ead2d66), [`65ce370`](https://github.com/graphql-hive/gateway/commit/65ce3702231068c946d4f95147b556cab57ad28c)]:
  - @graphql-tools/delegate@12.0.20
  - @graphql-tools/federation@4.4.9
  - @graphql-mesh/fusion-runtime@1.11.1

## 1.4.16
### Patch Changes

- Updated dependencies [[`65ecf28`](https://github.com/graphql-hive/gateway/commit/65ecf2829c379e1d3758b6ee61e83728ba9dd99f)]:
  - @graphql-mesh/fusion-runtime@1.11.0

## 1.4.15
### Patch Changes



- [#2467](https://github.com/graphql-hive/gateway/pull/2467) [`d51423d`](https://github.com/graphql-hive/gateway/commit/d51423d14a0aa97429c3d7d013a07e2c48d6eb62) Thanks [@vyacheslav-voloshyn](https://github.com/vyacheslav-voloshyn)! - Fix `BatchFetch` execution dropping the `$representations` variable for an entity alias that resolved to zero representations.
  
  When a `BatchFetch` plan node groups several entity fetches for the same subgraph into one aliased `_entities` request and one alias resolves to an empty representation list (e.g. a nullable federated field that is `null`), `buildBatchFetchVariables` omitted that alias's variable. The batched document still declares it as a required `[_Any!]!`, so the operation declared a variable it never provided and the subgraph rejected the whole request — failing the sibling aliases that *did* have representations.
  
  Empty aliases now send `[]`, keeping the operation valid (`_entities(representations: [])` simply returns `[]`).
- Updated dependencies [[`0bbdbbc`](https://github.com/graphql-hive/gateway/commit/0bbdbbc22b75d9705a77f96144af002c796a695d)]:
  - @graphql-tools/delegate@12.0.19
  - @graphql-tools/federation@4.4.8
  - @graphql-mesh/fusion-runtime@1.10.10

## 1.4.14
### Patch Changes



- [#2457](https://github.com/graphql-hive/gateway/pull/2457) [`2337cb9`](https://github.com/graphql-hive/gateway/commit/2337cb917efd72626c319d952f7713bf3da676d6) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.38` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.38) (from `^0.0.35`, in `dependencies`)
- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.10.9
  - @graphql-mesh/transport-common@1.0.17

## 1.4.13
### Patch Changes



- [#2458](https://github.com/graphql-hive/gateway/pull/2458) [`d1d8ee2`](https://github.com/graphql-hive/gateway/commit/d1d8ee2b64edf1ebeafd4b3a5d8d41382a6cd728) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.38` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.38) (from `^0.0.35`, in `dependencies`)


- [#2458](https://github.com/graphql-hive/gateway/pull/2458) [`d1d8ee2`](https://github.com/graphql-hive/gateway/commit/d1d8ee2b64edf1ebeafd4b3a5d8d41382a6cd728) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Various fixes and improvements to the Rust query planner
  
  For full information, please refer to the [Hive Router Node addon releases](https://github.com/graphql-hive/router/releases?q=node-addon&expanded=true).
- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.10.8
  - @graphql-tools/delegate@12.0.18
  - @graphql-tools/federation@4.4.7

## 1.4.12
### Patch Changes



- [#2441](https://github.com/graphql-hive/gateway/pull/2441) [`c23fe21`](https://github.com/graphql-hive/gateway/commit/c23fe2194ed42fbf303da2bd9b058ac6771febe4) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.35` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.35) (from `^0.0.28`, in `dependencies`)

## 1.4.11
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.4.6
  - @graphql-mesh/fusion-runtime@1.10.7

## 1.4.10
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.4.5
  - @graphql-mesh/fusion-runtime@1.10.6

## 1.4.9
### Patch Changes

- Updated dependencies [[`952f37f`](https://github.com/graphql-hive/gateway/commit/952f37f76bb4c48c135a3ea38e1c9555278b59fa)]:
  - @graphql-mesh/fusion-runtime@1.10.5

## 1.4.8
### Patch Changes



- [#2386](https://github.com/graphql-hive/gateway/pull/2386) [`537bb50`](https://github.com/graphql-hive/gateway/commit/537bb503189816e09dd2aa7c997ae2bc7722ff4c) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.28` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.28) (from `^0.0.24`, in `dependencies`)
- Updated dependencies [[`3e774e0`](https://github.com/graphql-hive/gateway/commit/3e774e050bc2d3c33e0f36a258ab6a8d94bf0750)]:
  - @graphql-tools/delegate@12.0.17
  - @graphql-mesh/fusion-runtime@1.10.4
  - @graphql-tools/federation@4.4.4

## 1.4.7
### Patch Changes

- Updated dependencies [[`2ccae41`](https://github.com/graphql-hive/gateway/commit/2ccae416160689bbdb2db06d1930d5e4e6c1ecac), [`eeebc74`](https://github.com/graphql-hive/gateway/commit/eeebc74a1619f5f0ccc339dd3e4429c8976bdd39)]:
  - @graphql-mesh/fusion-runtime@1.10.3
  - @graphql-tools/federation@4.4.3

## 1.4.6
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.4.2
  - @graphql-mesh/fusion-runtime@1.10.2

## 1.4.5
### Patch Changes



- [#2324](https://github.com/graphql-hive/gateway/pull/2324) [`98553c9`](https://github.com/graphql-hive/gateway/commit/98553c9674dbd5fc61425b14411fd6765719ef88) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.24` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.24) (from `^0.0.23`, in `dependencies`)
- Updated dependencies [[`deafdc0`](https://github.com/graphql-hive/gateway/commit/deafdc00e388ed195c2cdf77e98cd19e7d496d48)]:
  - @graphql-tools/delegate@12.0.16
  - @graphql-mesh/fusion-runtime@1.10.1
  - @graphql-tools/federation@4.4.1

## 1.4.4
### Patch Changes

- Updated dependencies [[`4db5afa`](https://github.com/graphql-hive/gateway/commit/4db5afadfc3703d7f0228140f5297ed1c99df967), [`8ffdc33`](https://github.com/graphql-hive/gateway/commit/8ffdc3360ca3e9274625c50b2fb1d41d307ecc70)]:
  - @graphql-mesh/fusion-runtime@1.9.0
  - @graphql-tools/federation@4.4.0

## 1.4.3
### Patch Changes



- [#2285](https://github.com/graphql-hive/gateway/pull/2285) [`e5bf019`](https://github.com/graphql-hive/gateway/commit/e5bf01939712eae423f94642469cebb0b69ac4eb) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/utils@^0.104.36` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.104.36) (from `^0.104.35`, in `dependencies`)
- Updated dependencies [[`e5bf019`](https://github.com/graphql-hive/gateway/commit/e5bf01939712eae423f94642469cebb0b69ac4eb), [`e5bf019`](https://github.com/graphql-hive/gateway/commit/e5bf01939712eae423f94642469cebb0b69ac4eb)]:
  - @graphql-mesh/fusion-runtime@1.8.10

## 1.4.2
### Patch Changes



- [#1932](https://github.com/graphql-hive/gateway/pull/1932) [`9177415`](https://github.com/graphql-hive/gateway/commit/9177415b347d055450f4fdc7acae6b32f7c71539) Thanks [@adambenhassen](https://github.com/adambenhassen)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.18` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.18) (from `^0.0.17`, in `dependencies`)


- [#2269](https://github.com/graphql-hive/gateway/pull/2269) [`dc55d98`](https://github.com/graphql-hive/gateway/commit/dc55d982b7162992e58c79ed4009075358153c48) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.23` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.23) (from `^0.0.22`, in `dependencies`)
- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.8.9

## 1.4.1
### Patch Changes



- [#2249](https://github.com/graphql-hive/gateway/pull/2249) [`6ac955d`](https://github.com/graphql-hive/gateway/commit/6ac955d2910fba67f5177681262dcd9b7ef3f079) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.22` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.22) (from `^0.0.20`, in `dependencies`)
  - Updated dependency [`@graphql-mesh/utils@^0.104.35` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.104.35) (from `^0.104.33`, in `dependencies`)
- Updated dependencies [[`6ac955d`](https://github.com/graphql-hive/gateway/commit/6ac955d2910fba67f5177681262dcd9b7ef3f079), [`6ac955d`](https://github.com/graphql-hive/gateway/commit/6ac955d2910fba67f5177681262dcd9b7ef3f079)]:
  - @graphql-mesh/fusion-runtime@1.8.9
  - @graphql-mesh/transport-common@1.0.16

## 1.4.0
### Minor Changes



- [#2253](https://github.com/graphql-hive/gateway/pull/2253) [`5c4917e`](https://github.com/graphql-hive/gateway/commit/5c4917eceb76f33cca03d0dff36b8d424e896673) Thanks [@ardatan](https://github.com/ardatan)! - Add entity resolution support for Subscription plans


### Patch Changes



- [#2250](https://github.com/graphql-hive/gateway/pull/2250) [`d8d578e`](https://github.com/graphql-hive/gateway/commit/d8d578e2e09f2e72e40e3ee9e9aee7727da43ffe) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.18` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.18) (from `^0.0.17`, in `dependencies`)


- [#2253](https://github.com/graphql-hive/gateway/pull/2253) [`5c4917e`](https://github.com/graphql-hive/gateway/commit/5c4917eceb76f33cca03d0dff36b8d424e896673) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.20` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.20) (from `^0.0.18`, in `dependencies`)
- Updated dependencies [[`dff525f`](https://github.com/graphql-hive/gateway/commit/dff525f214d3525434c5a73a5b3fb22c46550163)]:
  - @graphql-tools/delegate@12.0.14
  - @graphql-mesh/fusion-runtime@1.8.8
  - @graphql-tools/federation@4.3.7

## 1.3.3
### Patch Changes

- Updated dependencies [[`3645fe7`](https://github.com/graphql-hive/gateway/commit/3645fe7930fc026c33aea6d70aaf66cfd0f61d38)]:
  - @graphql-mesh/fusion-runtime@1.8.7

## 1.3.2
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.3.6
  - @graphql-mesh/fusion-runtime@1.8.6

## 1.3.1
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/delegate@12.0.13
  - @graphql-mesh/fusion-runtime@1.8.5
  - @graphql-tools/federation@4.3.5

## 1.3.0
### Minor Changes



- [#2203](https://github.com/graphql-hive/gateway/pull/2203) [`ded76e2`](https://github.com/graphql-hive/gateway/commit/ded76e273d12d938fe886d26f7612ac45b17a203) Thanks [@ardatan](https://github.com/ardatan)! - EDFS Support for Router Runtime


### Patch Changes



- [#2203](https://github.com/graphql-hive/gateway/pull/2203) [`ded76e2`](https://github.com/graphql-hive/gateway/commit/ded76e273d12d938fe886d26f7612ac45b17a203) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  
  - Added dependency [`@graphql-mesh/utils@^0.104.33` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.104.33) (to `dependencies`)
  - Added dependency [`@graphql-tools/delegate@workspace:^` ↗︎](https://www.npmjs.com/package/@graphql-tools/delegate/v/workspace:^) (to `dependencies`)
- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.8.4

## 1.2.5
### Patch Changes



- [#2201](https://github.com/graphql-hive/gateway/pull/2201) [`237f546`](https://github.com/graphql-hive/gateway/commit/237f546f2bb55d7ea9582fcb0127e38b0613f6b8) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.17` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.17) (from `^0.0.16`, in `dependencies`)


- [#2201](https://github.com/graphql-hive/gateway/pull/2201) [`237f546`](https://github.com/graphql-hive/gateway/commit/237f546f2bb55d7ea9582fcb0127e38b0613f6b8) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Update `@graphql-hive/router-query-planner` to v0.0.17
  
  This update includes fixes in the query planner:
  
  - **Preserve client aliases in mismatch output rewrites**: Fixed query planner mismatch handling so conflicting fields are tracked by response key (alias-aware), and internal alias rewrites restore the original client-facing key (alias-or-name) instead of always the schema field name.
- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.8.4

## 1.2.4
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.3.4
  - @graphql-mesh/fusion-runtime@1.8.4

## 1.2.3
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.3.3
  - @graphql-mesh/fusion-runtime@1.8.3

## 1.2.2
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.3.2
  - @graphql-mesh/fusion-runtime@1.8.2

## 1.2.1
### Patch Changes

- Updated dependencies [[`da68d27`](https://github.com/graphql-hive/gateway/commit/da68d2710dff1f8bca5b17bcd5368e631f72114e)]:
  - @graphql-tools/federation@4.3.1
  - @graphql-mesh/fusion-runtime@1.8.1

## 1.2.0
### Minor Changes



- [#2086](https://github.com/graphql-hive/gateway/pull/2086) [`cd81bf1`](https://github.com/graphql-hive/gateway/commit/cd81bf1393e151bf56749e2fc23787517edeb469) Thanks [@kamilkisiela](https://github.com/kamilkisiela)! - Add support for the `BatchFetch` plan node. When the query planner groups compatible entity fetches into a single `BatchFetch` node, the gateway runtime now executes them as one subgraph request with aliased `_entities` calls, reducing the number of downstream HTTP requests.



- [#2096](https://github.com/graphql-hive/gateway/pull/2096) [`4e626d4`](https://github.com/graphql-hive/gateway/commit/4e626d4cd2f1a6050a30b1219f5b5408ff56b3a6) Thanks [@ardatan](https://github.com/ardatan)! - Progressive Override Support in Rust QP Runtime


### Patch Changes

- Updated dependencies [[`4e626d4`](https://github.com/graphql-hive/gateway/commit/4e626d4cd2f1a6050a30b1219f5b5408ff56b3a6), [`08c9da2`](https://github.com/graphql-hive/gateway/commit/08c9da28af4587aa823f3b7a10af493fa87dab87)]:
  - @graphql-mesh/fusion-runtime@1.8.0
  - @graphql-tools/federation@4.3.0

## 1.1.16
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.2.14
  - @graphql-mesh/fusion-runtime@1.7.1

## 1.1.15
### Patch Changes

- Updated dependencies [[`5468882`](https://github.com/graphql-hive/gateway/commit/5468882253927113fa22030bceb265a31101792e)]:
  - @graphql-mesh/fusion-runtime@1.7.0

## 1.1.14
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.2.13
  - @graphql-mesh/fusion-runtime@1.6.11

## 1.1.13
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.10
  - @graphql-mesh/transport-common@1.0.15

## 1.1.12
### Patch Changes



- [#2001](https://github.com/graphql-hive/gateway/pull/2001) [`0408878`](https://github.com/graphql-hive/gateway/commit/04088789b84c037886c88c6545fa2452c55927cc) Thanks [@ardatan](https://github.com/ardatan)! - Fix projection while using Rust QP

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.9

## 1.1.11
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.2.12
  - @graphql-mesh/fusion-runtime@1.6.9

## 1.1.10
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.2.11
  - @graphql-mesh/fusion-runtime@1.6.8

## 1.1.9
### Patch Changes

- Updated dependencies [[`2200fc3`](https://github.com/graphql-hive/gateway/commit/2200fc3e9b94db77a642835bbf2d646c65b3e8d0)]:
  - @graphql-tools/federation@4.2.10
  - @graphql-mesh/fusion-runtime@1.6.7

## 1.1.8
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.2.9
  - @graphql-mesh/fusion-runtime@1.6.6

## 1.1.7
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.5
  - @graphql-mesh/transport-common@1.0.14

## 1.1.6
### Patch Changes



- [#1842](https://github.com/graphql-hive/gateway/pull/1842) [`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^11.0.0` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/11.0.0) (from `^10.10.3`, in `dependencies`)
- Updated dependencies [[`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f), [`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f), [`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f), [`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f)]:
  - @graphql-mesh/fusion-runtime@1.6.4
  - @graphql-mesh/transport-common@1.0.13
  - @graphql-tools/executor-common@1.0.6
  - @graphql-tools/federation@4.2.8

## 1.1.5
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.2.7
  - @graphql-mesh/fusion-runtime@1.6.3

## 1.1.4
### Patch Changes



- [#1783](https://github.com/graphql-hive/gateway/pull/1783) [`461a255`](https://github.com/graphql-hive/gateway/commit/461a2551112bca4dcd8123e1c8cbb3552a518d58) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.8` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.8) (from `^0.0.7`, in `dependencies`)


- [#1789](https://github.com/graphql-hive/gateway/pull/1789) [`25dbe4d`](https://github.com/graphql-hive/gateway/commit/25dbe4dd5d7ac27defcbed281636b42e27704795) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.9` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.9) (from `^0.0.8`, in `dependencies`)
- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.2

## 1.1.3
### Patch Changes



- [#1772](https://github.com/graphql-hive/gateway/pull/1772) [`35e02e9`](https://github.com/graphql-hive/gateway/commit/35e02e9195a32a2ba1d179b330c2e201e553f80c) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.7` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.7) (from `^0.0.6`, in `dependencies`)
- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.2

## 1.1.2
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.2.6
  - @graphql-mesh/fusion-runtime@1.6.2

## 1.1.1
### Patch Changes

- Updated dependencies []:
  - @graphql-tools/federation@4.2.5
  - @graphql-mesh/fusion-runtime@1.6.1

## 1.1.0
### Minor Changes



- [#1708](https://github.com/graphql-hive/gateway/pull/1708) [`bc6cddd`](https://github.com/graphql-hive/gateway/commit/bc6cddd1c53a012dd02a1d8a7217a28e65cc6ae9) Thanks [@ardatan](https://github.com/ardatan)! - Support Stitching transforms (w/ Mesh directives)


### Patch Changes



- [#1727](https://github.com/graphql-hive/gateway/pull/1727) [`1dbc653`](https://github.com/graphql-hive/gateway/commit/1dbc6536cb992a705cac7894acca6fe5431b72de) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.4` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.4) (from `^0.0.3`, in `dependencies`)


- [#1739](https://github.com/graphql-hive/gateway/pull/1739) [`8ff2e47`](https://github.com/graphql-hive/gateway/commit/8ff2e471f368d5e41f91a7fe1f1b0e494ef3e6ff) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.6` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.6) (from `^0.0.4`, in `dependencies`)


- [#1740](https://github.com/graphql-hive/gateway/pull/1740) [`9cfe2a5`](https://github.com/graphql-hive/gateway/commit/9cfe2a555fcbc9a70ba04b32d6844a7a795de624) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/router-query-planner@^0.0.6` ↗︎](https://www.npmjs.com/package/@graphql-hive/router-query-planner/v/0.0.6) (from `^0.0.4`, in `dependencies`)


- [#1708](https://github.com/graphql-hive/gateway/pull/1708) [`bc6cddd`](https://github.com/graphql-hive/gateway/commit/bc6cddd1c53a012dd02a1d8a7217a28e65cc6ae9) Thanks [@ardatan](https://github.com/ardatan)! - Handle listed enum values correctly
  Previously when a field like `[MyEnum!]!` is projected, it was projecting it like it is `MyEnum`.


- [#1739](https://github.com/graphql-hive/gateway/pull/1739) [`8ff2e47`](https://github.com/graphql-hive/gateway/commit/8ff2e471f368d5e41f91a7fe1f1b0e494ef3e6ff) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Expose the query plan by using the `useQueryPlan` plugin

- Updated dependencies [[`bc6cddd`](https://github.com/graphql-hive/gateway/commit/bc6cddd1c53a012dd02a1d8a7217a28e65cc6ae9)]:
  - @graphql-mesh/fusion-runtime@1.6.0
  - @graphql-tools/federation@4.2.4

## 1.0.1
### Patch Changes



- [#1691](https://github.com/graphql-hive/gateway/pull/1691) [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/executor@^1.4.13` ↗︎](https://www.npmjs.com/package/@graphql-tools/executor/v/1.4.13) (from `^1.4.11`, in `dependencies`)
  - Updated dependency [`@graphql-tools/utils@^10.10.3` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.10.3) (from `^10.9.1`, in `dependencies`)
- Updated dependencies [[`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb), [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb), [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb), [`478d7e2`](https://github.com/graphql-hive/gateway/commit/478d7e25ef47fb8fb6183010a8bb61ac31688c55), [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb)]:
  - @graphql-mesh/fusion-runtime@1.5.1
  - @graphql-mesh/transport-common@1.0.12
  - @graphql-tools/executor-common@1.0.5
  - @graphql-tools/federation@4.2.3

## 1.0.0
### Major Changes



- [#1629](https://github.com/graphql-hive/gateway/pull/1629) [`073a078`](https://github.com/graphql-hive/gateway/commit/073a078c8cdbdd4ec33fdb9d3aeb4955fbcfb103) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Hive Router Runtime for Hive Gateway
  
  [Read more about it in the documentation.](https://the-guild.dev/graphql/hive/docs/gateway/other-features/router-runtime)

### Patch Changes

- Updated dependencies [[`073a078`](https://github.com/graphql-hive/gateway/commit/073a078c8cdbdd4ec33fdb9d3aeb4955fbcfb103)]:
  - @graphql-mesh/fusion-runtime@1.5.0
