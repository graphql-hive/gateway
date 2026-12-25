# @graphql-hive/gateway-testing

## 17.0.0
### Patch Changes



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
- Updated dependencies [[`c8c5814`](https://github.com/graphql-hive/gateway/commit/c8c58146d215f216f79ba6dc69a7fbb17c605a35), [`f920ffd`](https://github.com/graphql-hive/gateway/commit/f920ffdd430cb21e621a55756062ba344a8652ef), [`8115375`](https://github.com/graphql-hive/gateway/commit/811537519eb3e6980f9605a7eb693f2eeca12ad5), [`8115375`](https://github.com/graphql-hive/gateway/commit/811537519eb3e6980f9605a7eb693f2eeca12ad5)]:
  - @graphql-hive/gateway-runtime@3.3.0

## 16.0.0
### Patch Changes

- Updated dependencies [[`fda4c9d`](https://github.com/graphql-hive/gateway/commit/fda4c9d780672d604e50415464e4ddfbf28228c0)]:
  - @graphql-hive/gateway-runtime@3.2.0

## 15.0.2
### Patch Changes

- Updated dependencies [[`07f6901`](https://github.com/graphql-hive/gateway/commit/07f69016ea61897fbb6c7ceaf9503dd956998371)]:
  - @graphql-hive/gateway-runtime@3.1.2

## 15.0.1
### Patch Changes

- Updated dependencies [[`0152308`](https://github.com/graphql-hive/gateway/commit/015230816bac11f0f227136fb0686779163294e1)]:
  - @graphql-hive/gateway-runtime@3.1.1

## 15.0.0
### Patch Changes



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
- Updated dependencies [[`0b24099`](https://github.com/graphql-hive/gateway/commit/0b24099aa7fb645c944368741f78979cf0a158d8), [`8df54d4`](https://github.com/graphql-hive/gateway/commit/8df54d4b7249b198c4e5d5fb068c69c96153cea2), [`fbb314a`](https://github.com/graphql-hive/gateway/commit/fbb314a7a8de3c968241e1d2a357a153f2ef962f)]:
  - @graphql-hive/gateway-runtime@3.1.0

## 14.0.2
### Patch Changes

- Updated dependencies [[`dfcb38d`](https://github.com/graphql-hive/gateway/commit/dfcb38df99f13ad5d10c4d2e44a3a3f09c907bbb), [`8dfe410`](https://github.com/graphql-hive/gateway/commit/8dfe410f6afd82d3cfda077de4a4735dec33cde5), [`55a9a00`](https://github.com/graphql-hive/gateway/commit/55a9a001448cdea5ee3c0da90a5495d6e4fa8175), [`edbbf24`](https://github.com/graphql-hive/gateway/commit/edbbf24196b0a2619d57e9e039ae4b95bbed7a1a)]:
  - @graphql-hive/gateway-runtime@3.0.2

## 14.0.1
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@3.0.1

## 14.0.0
### Major Changes



- [#2670](https://github.com/graphql-hive/gateway/pull/2670) [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Drop GraphQL v15 (and older) support. Only GraphQL v16 and v17 are supported now.
  
  Upgrade to `graphql@^16` or `graphql@^17`. Hive Gateway packages require `graphql@^16.9.0` or later.
  
  `@graphql-tools/stitch` no longer reads legacy `#` comment descriptions (`commentDescriptions`, removed in GraphQL v16) from type definitions; use string descriptions (`"""..."""`) instead.


- [#2670](https://github.com/graphql-hive/gateway/pull/2670) [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Drop Node.js 20 support. The minimum supported Node.js version is now 22.15.0.
  
  Upgrade to Node.js 22.15.0 or later.

### Patch Changes

- Updated dependencies [[`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`4eb4a6c`](https://github.com/graphql-hive/gateway/commit/4eb4a6c89176a04a38ced9cd99608e6c639fd5ee), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`abde25d`](https://github.com/graphql-hive/gateway/commit/abde25d02f1cf0494210121b0aa6426513ac90e3), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`5144835`](https://github.com/graphql-hive/gateway/commit/51448354ac5c0a3369b051a6fc0708a2461cd212), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2)]:
  - @graphql-hive/gateway-runtime@3.0.0
  - @graphql-tools/executor-http@4.0.0

## 13.0.4
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.14.4

## 13.0.3
### Patch Changes

- Updated dependencies [[`5cb2482`](https://github.com/graphql-hive/gateway/commit/5cb2482881397af69c81111f04797ff8adbc12c8)]:
  - @graphql-hive/gateway-runtime@2.14.3

## 13.0.2
### Patch Changes

- Updated dependencies [[`ad89e84`](https://github.com/graphql-hive/gateway/commit/ad89e8443b1839e79fa6c34a0347a2f3c67d3ec2)]:
  - @graphql-hive/gateway-runtime@2.14.2

## 13.0.1
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.14.1

## 13.0.0
### Patch Changes

- Updated dependencies [[`c3d7794`](https://github.com/graphql-hive/gateway/commit/c3d77944aea67b53a18cd3688dc3a5dd6aae75be), [`c3d7794`](https://github.com/graphql-hive/gateway/commit/c3d77944aea67b53a18cd3688dc3a5dd6aae75be)]:
  - @graphql-hive/gateway-runtime@2.14.0

## 12.0.5
### Patch Changes

- Updated dependencies [[`3e0a896`](https://github.com/graphql-hive/gateway/commit/3e0a896cf110d8a6290e20b10b6865813301f5ca)]:
  - @graphql-tools/executor-http@3.6.2
  - @graphql-hive/gateway-runtime@2.13.5

## 12.0.4
### Patch Changes



- [`e288224`](https://github.com/graphql-hive/gateway/commit/e28822460e2189e3b1e112bf2ad9072d68c01f90) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^12.1.0` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/12.1.0) (from `^12.0.1`, in `dependencies`)
- Updated dependencies [[`e288224`](https://github.com/graphql-hive/gateway/commit/e28822460e2189e3b1e112bf2ad9072d68c01f90)]:
  - @graphql-tools/executor-http@3.6.1
  - @graphql-hive/gateway-runtime@2.13.4

## 12.0.3
### Patch Changes

- Updated dependencies [[`cc5870d`](https://github.com/graphql-hive/gateway/commit/cc5870de856effe1e277b79ee2cd87bd046179a2)]:
  - @graphql-tools/executor-http@3.6.0
  - @graphql-hive/gateway-runtime@2.13.3

## 12.0.2
### Patch Changes

- Updated dependencies [[`4a2d3b6`](https://github.com/graphql-hive/gateway/commit/4a2d3b6a4e34cbe984ce7e36fd3306d907fb29d1)]:
  - @graphql-tools/executor-http@3.5.1
  - @graphql-hive/gateway-runtime@2.13.2

## 12.0.1
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.13.1

## 12.0.0
### Patch Changes

- Updated dependencies [[`127576a`](https://github.com/graphql-hive/gateway/commit/127576a9e823cd2425c69432166a175464882b7f), [`befdb8e`](https://github.com/graphql-hive/gateway/commit/befdb8e3e352650c9f6c4e5fbeadfcf3615ee6ae), [`127576a`](https://github.com/graphql-hive/gateway/commit/127576a9e823cd2425c69432166a175464882b7f)]:
  - @graphql-hive/gateway-runtime@2.13.0
  - @graphql-tools/executor-http@3.5.0

## 11.0.2
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.12.2

## 11.0.1
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.12.1

## 11.0.0
### Patch Changes

- Updated dependencies [[`f549a09`](https://github.com/graphql-hive/gateway/commit/f549a099824d1eb37a7a77f321db766e16b2f0fd), [`f549a09`](https://github.com/graphql-hive/gateway/commit/f549a099824d1eb37a7a77f321db766e16b2f0fd)]:
  - @graphql-hive/gateway-runtime@2.12.0

## 10.0.1
### Patch Changes

- Updated dependencies [[`47fe3d6`](https://github.com/graphql-hive/gateway/commit/47fe3d6846f3c6227985168cac6bb2d5f1db91cc)]:
  - @graphql-tools/executor-http@3.4.1
  - @graphql-hive/gateway-runtime@2.11.1

## 10.0.0
### Minor Changes



- [#2604](https://github.com/graphql-hive/gateway/pull/2604) [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Support GraphQL 16 with @graphql-tools/utils v12
  
  Preserves GraphQL 16 compatibility while upgrading to `@graphql-tools/utils` v12, `@graphql-tools/executor` v2, and the compatible `@graphql-tools/schema` and `@graphql-tools/merge` releases. Consumers now receive consistent resolver and execution request types without conflicts between different GraphQL Tools versions.
  
  Stitched and delegated operations handle the new executor variable result shape correctly, including variables used by directives. Resolver execution also supports the executor's cancellation and asynchronous work helpers while remaining compatible with the GraphQL 16 `GraphQLResolveInfo` API.

### Patch Changes



- [#2604](https://github.com/graphql-hive/gateway/pull/2604) [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^12.0.1` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/12.0.1) (from `^11.0.0`, in `dependencies`)
- Updated dependencies [[`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830), [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830), [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830)]:
  - @graphql-hive/gateway-runtime@2.11.0
  - @graphql-tools/executor-http@3.4.0

## 9.0.11
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.11

## 9.0.10
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.10

## 9.0.9
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.9

## 9.0.8
### Patch Changes



- [#2549](https://github.com/graphql-hive/gateway/pull/2549) [`091fcd2`](https://github.com/graphql-hive/gateway/commit/091fcd282af0842d24cdb994c8e0a0d635e8c1e2) Thanks [@dotansimha](https://github.com/dotansimha)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/fusion-composition@^0.11.2` ↗︎](https://www.npmjs.com/package/@graphql-mesh/fusion-composition/v/0.11.2) (from `^0.8.46`, in `dependencies`)
- Updated dependencies [[`091fcd2`](https://github.com/graphql-hive/gateway/commit/091fcd282af0842d24cdb994c8e0a0d635e8c1e2)]:
  - @graphql-hive/gateway-runtime@2.10.8

## 9.0.7
### Patch Changes

- Updated dependencies [[`90c41c8`](https://github.com/graphql-hive/gateway/commit/90c41c8cc3c65af3184d9dc1f1a194edba141a79)]:
  - @graphql-hive/gateway-runtime@2.10.7

## 9.0.6
### Patch Changes

- Updated dependencies [[`530eca8`](https://github.com/graphql-hive/gateway/commit/530eca85a7745d53145ced209b6b2ce4b3798e1c)]:
  - @graphql-hive/gateway-runtime@2.10.6

## 9.0.5
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.5

## 9.0.4
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.4

## 9.0.3
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.3

## 9.0.2
### Patch Changes

- Updated dependencies [[`6f2c3b6`](https://github.com/graphql-hive/gateway/commit/6f2c3b64b05f6ba17928fd098915c2167f3daedc)]:
  - @graphql-hive/gateway-runtime@2.10.2

## 9.0.1
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.1

## 9.0.0
### Patch Changes

- Updated dependencies [[`65ecf28`](https://github.com/graphql-hive/gateway/commit/65ecf2829c379e1d3758b6ee61e83728ba9dd99f)]:
  - @graphql-hive/gateway-runtime@2.10.0

## 8.0.10
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.9.10

## 8.0.9
### Patch Changes

- Updated dependencies [[`2337cb9`](https://github.com/graphql-hive/gateway/commit/2337cb917efd72626c319d952f7713bf3da676d6), [`2337cb9`](https://github.com/graphql-hive/gateway/commit/2337cb917efd72626c319d952f7713bf3da676d6)]:
  - @graphql-hive/gateway-runtime@2.9.9

## 8.0.8
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.9.8

## 8.0.7
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.9.7

## 8.0.6
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.9.6

## 8.0.5
### Patch Changes



- [#2391](https://github.com/graphql-hive/gateway/pull/2391) [`952f37f`](https://github.com/graphql-hive/gateway/commit/952f37f76bb4c48c135a3ea38e1c9555278b59fa) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`graphql-yoga@^5.21.1` ↗︎](https://www.npmjs.com/package/graphql-yoga/v/5.21.1) (from `^5.16.2`, in `dependencies`)
- Updated dependencies [[`952f37f`](https://github.com/graphql-hive/gateway/commit/952f37f76bb4c48c135a3ea38e1c9555278b59fa), [`952f37f`](https://github.com/graphql-hive/gateway/commit/952f37f76bb4c48c135a3ea38e1c9555278b59fa)]:
  - @graphql-hive/gateway-runtime@2.9.5

## 8.0.4
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.9.4

## 8.0.3
### Patch Changes

- Updated dependencies [[`2ccae41`](https://github.com/graphql-hive/gateway/commit/2ccae416160689bbdb2db06d1930d5e4e6c1ecac)]:
  - @graphql-hive/gateway-runtime@2.9.3

## 8.0.2
### Patch Changes

- Updated dependencies [[`0f8706c`](https://github.com/graphql-hive/gateway/commit/0f8706c54556669148de1bf74725cc8c896e5ced)]:
  - @graphql-tools/executor-http@3.3.0
  - @graphql-hive/gateway-runtime@2.9.2

## 8.0.1
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.9.1

## 8.0.0
### Patch Changes

- Updated dependencies [[`0625f67`](https://github.com/graphql-hive/gateway/commit/0625f67b021ce7edf912cad02f40fa276cd5ffb2)]:
  - @graphql-hive/gateway-runtime@2.9.0

## 7.0.11
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.8.11

## 7.0.10
### Patch Changes

- Updated dependencies [[`e5bf019`](https://github.com/graphql-hive/gateway/commit/e5bf01939712eae423f94642469cebb0b69ac4eb), [`e5bf019`](https://github.com/graphql-hive/gateway/commit/e5bf01939712eae423f94642469cebb0b69ac4eb)]:
  - @graphql-hive/gateway-runtime@2.8.10

## 7.0.9
### Patch Changes

- Updated dependencies [[`9177415`](https://github.com/graphql-hive/gateway/commit/9177415b347d055450f4fdc7acae6b32f7c71539), [`8650db2`](https://github.com/graphql-hive/gateway/commit/8650db2fa1dd849af9afa96921075d5c880b90be)]:
  - @graphql-hive/gateway-runtime@2.8.9

## 7.0.8
### Patch Changes



- [#2249](https://github.com/graphql-hive/gateway/pull/2249) [`6ac955d`](https://github.com/graphql-hive/gateway/commit/6ac955d2910fba67f5177681262dcd9b7ef3f079) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/fusion-composition@^0.8.46` ↗︎](https://www.npmjs.com/package/@graphql-mesh/fusion-composition/v/0.8.46) (from `^0.8.20`, in `dependencies`)
- Updated dependencies [[`6ac955d`](https://github.com/graphql-hive/gateway/commit/6ac955d2910fba67f5177681262dcd9b7ef3f079)]:
  - @graphql-hive/gateway-runtime@2.8.8

## 7.0.7
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.8.7

## 7.0.6
### Patch Changes

- Updated dependencies [[`994a292`](https://github.com/graphql-hive/gateway/commit/994a2927aa16d16c96d1e0ebd0c4c9884a331662), [`66e83ed`](https://github.com/graphql-hive/gateway/commit/66e83edc2beccbdacecc53e50fad8017c3651495)]:
  - @graphql-hive/gateway-runtime@2.8.6

## 7.0.5
### Patch Changes

- Updated dependencies [[`95ea66e`](https://github.com/graphql-hive/gateway/commit/95ea66e020d7b3d487e991468406964303e98e86)]:
  - @graphql-hive/gateway-runtime@2.8.5

## 7.0.4
### Patch Changes

- Updated dependencies [[`786e06f`](https://github.com/graphql-hive/gateway/commit/786e06f4e3d74c76a7274bbbc69100a7d30549e6)]:
  - @graphql-tools/executor-http@3.2.1
  - @graphql-hive/gateway-runtime@2.8.4

## 7.0.3
### Patch Changes

- Updated dependencies [[`59ef8f7`](https://github.com/graphql-hive/gateway/commit/59ef8f733d4fced3416bc95d323f00fb46e69b95)]:
  - @graphql-tools/executor-http@3.2.0
  - @graphql-hive/gateway-runtime@2.8.3

## 7.0.2
### Patch Changes

- Updated dependencies [[`9b1ef30`](https://github.com/graphql-hive/gateway/commit/9b1ef30e914bc9a449977cf9be295a68df8a9d49)]:
  - @graphql-hive/gateway-runtime@2.8.2

## 7.0.1
### Patch Changes

- Updated dependencies [[`f9d2f0e`](https://github.com/graphql-hive/gateway/commit/f9d2f0ea9e7f172b8270c17961a98bc52a7ba49d)]:
  - @graphql-tools/executor-http@3.1.4
  - @graphql-hive/gateway-runtime@2.8.1

## 7.0.0
### Patch Changes

- Updated dependencies [[`323626f`](https://github.com/graphql-hive/gateway/commit/323626ff877f50e509e45cc56ce82602d5118a1d), [`323626f`](https://github.com/graphql-hive/gateway/commit/323626ff877f50e509e45cc56ce82602d5118a1d), [`04caeff`](https://github.com/graphql-hive/gateway/commit/04caeff1d6a6df68720d4ab0b87d20a486ed115a)]:
  - @graphql-hive/gateway-runtime@2.8.0
  - @graphql-tools/executor-http@3.1.3

## 6.0.12
### Patch Changes

- Updated dependencies [[`f85a9fe`](https://github.com/graphql-hive/gateway/commit/f85a9fe11dc88a7fa8397c5372ef24f9e91b638e)]:
  - @graphql-tools/executor-http@3.1.2
  - @graphql-hive/gateway-runtime@2.7.11

## 6.0.11
### Patch Changes



- [#2152](https://github.com/graphql-hive/gateway/pull/2152) [`3d318b4`](https://github.com/graphql-hive/gateway/commit/3d318b493bbd4c73544a1295da69a8b3e72ff188) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - dependencies updates:
  
  - Updated dependency [`@apollo/subgraph@^2.13.3` ↗︎](https://www.npmjs.com/package/@apollo/subgraph/v/2.13.3) (from `^2.11.3`, in `dependencies`)

## 6.0.10
### Patch Changes

- Updated dependencies [[`f35b57a`](https://github.com/graphql-hive/gateway/commit/f35b57ab3d03053ed52d5d57f86e42f54d8ff613)]:
  - @graphql-hive/gateway-runtime@2.7.10

## 6.0.9
### Patch Changes

- Updated dependencies [[`6e15d41`](https://github.com/graphql-hive/gateway/commit/6e15d4107159c931aa65f075278104832f3f64a8)]:
  - @graphql-hive/gateway-runtime@2.7.9

## 6.0.8
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.7.8

## 6.0.7
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.7.7

## 6.0.6
### Patch Changes

- Updated dependencies [[`dae3fe4`](https://github.com/graphql-hive/gateway/commit/dae3fe4fbb9c78598d1bbf91c2ed07ab1b90f05d)]:
  - @graphql-tools/executor-http@3.1.1
  - @graphql-hive/gateway-runtime@2.7.6

## 6.0.5
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.7.5

## 6.0.4
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.7.4

## 6.0.3
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.7.3

## 6.0.2
### Patch Changes

- Updated dependencies [[`bd5e436`](https://github.com/graphql-hive/gateway/commit/bd5e436ec951cb572eadaaf2f5831480201c18b0)]:
  - @graphql-hive/gateway-runtime@2.7.2

## 6.0.1
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.7.1

## 6.0.0
### Patch Changes

- Updated dependencies [[`107dcf2`](https://github.com/graphql-hive/gateway/commit/107dcf2e5f58aaf5feb6e69d7d6917cfb4f709dd)]:
  - @graphql-hive/gateway-runtime@2.7.0

## 5.0.1
### Patch Changes

- Updated dependencies [[`8028028`](https://github.com/graphql-hive/gateway/commit/8028028109a6e14d7bb332eb37e817082e1a8de2)]:
  - @graphql-hive/gateway-runtime@2.6.1

## 5.0.0
### Patch Changes

- Updated dependencies [[`88ca1bf`](https://github.com/graphql-hive/gateway/commit/88ca1bfbaf58bd83eab6ec86b6cdc4375608e881), [`88ca1bf`](https://github.com/graphql-hive/gateway/commit/88ca1bfbaf58bd83eab6ec86b6cdc4375608e881)]:
  - @graphql-hive/gateway-runtime@2.6.0

## 4.0.5
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.5.5

## 4.0.4
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.5.4

## 4.0.3
### Patch Changes

- Updated dependencies [[`c4802be`](https://github.com/graphql-hive/gateway/commit/c4802be46fac65f945a07bf3e9d127b10fc6f119), [`d031026`](https://github.com/graphql-hive/gateway/commit/d031026ec2a0c273801bab3d81d2845f5838f15f), [`d031026`](https://github.com/graphql-hive/gateway/commit/d031026ec2a0c273801bab3d81d2845f5838f15f)]:
  - @graphql-hive/gateway-runtime@2.5.3

## 4.0.2
### Patch Changes



- [#1842](https://github.com/graphql-hive/gateway/pull/1842) [`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^11.0.0` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/11.0.0) (from `^10.10.3`, in `dependencies`)
- Updated dependencies [[`b1a4f60`](https://github.com/graphql-hive/gateway/commit/b1a4f60f1e31d3dc8c7afd816bd117eafb0c217f), [`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f), [`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f), [`9f29d58`](https://github.com/graphql-hive/gateway/commit/9f29d587946383482ad55924fe49b9e7804f48a3)]:
  - @graphql-hive/gateway-runtime@2.5.2
  - @graphql-tools/executor-http@3.1.0

## 4.0.1
### Patch Changes

- Updated dependencies [[`3046dc2`](https://github.com/graphql-hive/gateway/commit/3046dc2e0721c0dc55cb74889b0d21525a8a52ea)]:
  - @graphql-hive/gateway-runtime@2.5.1

## 4.0.0
### Patch Changes

- Updated dependencies [[`15b9e50`](https://github.com/graphql-hive/gateway/commit/15b9e5037fa74f8c1a8e662e196268a88642c27d), [`abd350b`](https://github.com/graphql-hive/gateway/commit/abd350b913c8938cf173a4a5e25b3ba6c04016fc), [`c913e6c`](https://github.com/graphql-hive/gateway/commit/c913e6cfec407d4d2da5b264d38047a9df8e09f0), [`a50d93a`](https://github.com/graphql-hive/gateway/commit/a50d93a0bc8f3c67de7449ad9102d3f3b60ea96a)]:
  - @graphql-hive/gateway-runtime@2.5.0

## 3.0.1
### Patch Changes

- Updated dependencies [[`7e33249`](https://github.com/graphql-hive/gateway/commit/7e332496179d213cf10f055b282ce30ab68279d1), [`db20a29`](https://github.com/graphql-hive/gateway/commit/db20a298c57c717495cbdbcaa6a8aa5b369da909), [`db20a29`](https://github.com/graphql-hive/gateway/commit/db20a298c57c717495cbdbcaa6a8aa5b369da909)]:
  - @graphql-hive/gateway-runtime@2.4.1

## 3.0.0
### Patch Changes

- Updated dependencies [[`8fdaef5`](https://github.com/graphql-hive/gateway/commit/8fdaef56d70998dacaed829c278fa7079062ad67), [`2cab632`](https://github.com/graphql-hive/gateway/commit/2cab632d9094ed76badccf01c1ab8c37bc24112b)]:
  - @graphql-hive/gateway-runtime@2.4.0

## 2.0.7
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.3.7

## 2.0.6
### Patch Changes

- Updated dependencies [[`0ded04f`](https://github.com/graphql-hive/gateway/commit/0ded04f56d9d9dea8c412e2e320fb89815108362), [`8ff2e47`](https://github.com/graphql-hive/gateway/commit/8ff2e471f368d5e41f91a7fe1f1b0e494ef3e6ff), [`9cfe2a5`](https://github.com/graphql-hive/gateway/commit/9cfe2a555fcbc9a70ba04b32d6844a7a795de624)]:
  - @graphql-hive/gateway-runtime@2.3.6

## 2.0.5
### Patch Changes



- [#1691](https://github.com/graphql-hive/gateway/pull/1691) [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^10.10.3` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.10.3) (from `^10.10.1`, in `dependencies`)
- Updated dependencies [[`4801627`](https://github.com/graphql-hive/gateway/commit/4801627ef16e963bed0052d0f071879004614a14), [`478d7e2`](https://github.com/graphql-hive/gateway/commit/478d7e25ef47fb8fb6183010a8bb61ac31688c55), [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb), [`a81b8b2`](https://github.com/graphql-hive/gateway/commit/a81b8b20ecdfda53fb77ae5fae3cbd508ab08936), [`ce83f35`](https://github.com/graphql-hive/gateway/commit/ce83f356cbeb2f8413689204275710e7d7a27822), [`478d7e2`](https://github.com/graphql-hive/gateway/commit/478d7e25ef47fb8fb6183010a8bb61ac31688c55), [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb), [`2993f24`](https://github.com/graphql-hive/gateway/commit/2993f24f8e46853c0d2667c0cd2bf96190f3a2b2)]:
  - @graphql-hive/gateway-runtime@2.3.5
  - @graphql-tools/executor-http@3.0.7

## 2.0.4
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.3.4

## 2.0.3
### Patch Changes



- [#1677](https://github.com/graphql-hive/gateway/pull/1677) [`3fbf360`](https://github.com/graphql-hive/gateway/commit/3fbf3602bedbc4c4bb1947fcdca60bc27789ceb7) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/fusion-composition@^0.8.20` ↗︎](https://www.npmjs.com/package/@graphql-mesh/fusion-composition/v/0.8.20) (from `^0.8.19`, in `dependencies`)
- Updated dependencies [[`3fbf360`](https://github.com/graphql-hive/gateway/commit/3fbf3602bedbc4c4bb1947fcdca60bc27789ceb7)]:
  - @graphql-hive/gateway-runtime@2.3.3

## 2.0.2
### Patch Changes



- [#1662](https://github.com/graphql-hive/gateway/pull/1662) [`27789de`](https://github.com/graphql-hive/gateway/commit/27789de7967cb5299d471c00434591f309b978ff) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^10.10.1` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.10.1) (from `^10.10.0`, in `dependencies`)
  - Updated dependency [`graphql-yoga@^5.16.1` ↗︎](https://www.npmjs.com/package/graphql-yoga/v/5.16.1) (from `^5.16.0`, in `dependencies`)


- [#1669](https://github.com/graphql-hive/gateway/pull/1669) [`1bfac64`](https://github.com/graphql-hive/gateway/commit/1bfac649f00f1b5ac830813030cec64522fea29f) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/fusion-composition@^0.8.19` ↗︎](https://www.npmjs.com/package/@graphql-mesh/fusion-composition/v/0.8.19) (from `^0.8.18`, in `dependencies`)


- [#1672](https://github.com/graphql-hive/gateway/pull/1672) [`3f6b99d`](https://github.com/graphql-hive/gateway/commit/3f6b99d152cbcc17d4ec3c97bc48dae452982151) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`graphql-yoga@^5.16.2` ↗︎](https://www.npmjs.com/package/graphql-yoga/v/5.16.2) (from `^5.16.1`, in `dependencies`)
- Updated dependencies [[`9c789fb`](https://github.com/graphql-hive/gateway/commit/9c789fb11f6de80e781ff056cb5b98c548938bea), [`810e12b`](https://github.com/graphql-hive/gateway/commit/810e12bd5d24f90ade73f3b257a16277d2731355), [`27789de`](https://github.com/graphql-hive/gateway/commit/27789de7967cb5299d471c00434591f309b978ff), [`d678113`](https://github.com/graphql-hive/gateway/commit/d678113debfe28095ed6e09c2abba4451a42608a), [`1bfac64`](https://github.com/graphql-hive/gateway/commit/1bfac649f00f1b5ac830813030cec64522fea29f), [`17bbebd`](https://github.com/graphql-hive/gateway/commit/17bbebd241c4285068a6f7045427869d3ca1b1ec), [`3f6b99d`](https://github.com/graphql-hive/gateway/commit/3f6b99d152cbcc17d4ec3c97bc48dae452982151), [`9c789fb`](https://github.com/graphql-hive/gateway/commit/9c789fb11f6de80e781ff056cb5b98c548938bea), [`27789de`](https://github.com/graphql-hive/gateway/commit/27789de7967cb5299d471c00434591f309b978ff), [`c754a96`](https://github.com/graphql-hive/gateway/commit/c754a96d49ea69f54f57a8f1b01baf9d2fb947b6)]:
  - @graphql-hive/gateway-runtime@2.3.2
  - @graphql-tools/executor-http@3.0.6

## 2.0.1
### Patch Changes



- [#1654](https://github.com/graphql-hive/gateway/pull/1654) [`efed5e0`](https://github.com/graphql-hive/gateway/commit/efed5e0c257edcacb51dae7f670c2026a747a851) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^10.10.0` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.10.0) (from `^10.9.1`, in `dependencies`)
- Updated dependencies [[`efed5e0`](https://github.com/graphql-hive/gateway/commit/efed5e0c257edcacb51dae7f670c2026a747a851), [`efed5e0`](https://github.com/graphql-hive/gateway/commit/efed5e0c257edcacb51dae7f670c2026a747a851)]:
  - @graphql-hive/gateway-runtime@2.3.1
  - @graphql-tools/executor-http@3.0.5

## 2.0.0
### Patch Changes



- [#1637](https://github.com/graphql-hive/gateway/pull/1637) [`aa1cb63`](https://github.com/graphql-hive/gateway/commit/aa1cb635583e41ed0f8ebe7ae4897feedec50a71) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/fusion-composition@^0.8.18` ↗︎](https://www.npmjs.com/package/@graphql-mesh/fusion-composition/v/0.8.18) (from `^0.8.17`, in `dependencies`)
- Updated dependencies [[`aa1cb63`](https://github.com/graphql-hive/gateway/commit/aa1cb635583e41ed0f8ebe7ae4897feedec50a71), [`4a5b67d`](https://github.com/graphql-hive/gateway/commit/4a5b67de55f3aabb775903fb41d935fd64c5296d), [`bcadf1c`](https://github.com/graphql-hive/gateway/commit/bcadf1cee54b62ed13fbcc02d3e6624eddea707b), [`4a5b67d`](https://github.com/graphql-hive/gateway/commit/4a5b67de55f3aabb775903fb41d935fd64c5296d), [`af7a7de`](https://github.com/graphql-hive/gateway/commit/af7a7de0ebd81a5b41702052a3ddf466f5d84437)]:
  - @graphql-hive/gateway-runtime@2.3.0

## 1.0.0
### Major Changes



- [#1625](https://github.com/graphql-hive/gateway/pull/1625) [`357d931`](https://github.com/graphql-hive/gateway/commit/357d931a715d58e7a70072e325774e650bf27446) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Hive Gateway tester and testing utilities
  
  Detailed documentation can be found [here](https://the-guild.dev/graphql/hive/docs/gateway/other-features/testing/gateway-tester).

### Patch Changes

- Updated dependencies [[`19a6cc4`](https://github.com/graphql-hive/gateway/commit/19a6cc45572afdfdae8d6daf6340da489ddd6b0f), [`40139dc`](https://github.com/graphql-hive/gateway/commit/40139dcdc257785acba3126e22451b5688ff7773), [`d2b3dff`](https://github.com/graphql-hive/gateway/commit/d2b3dff99cc08c4e7a7c551c067e90239671febb), [`a8458b2`](https://github.com/graphql-hive/gateway/commit/a8458b24e71fda37a515eaf9ac9af43a73e7823f)]:
  - @graphql-hive/gateway-runtime@2.2.0
