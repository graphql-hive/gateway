# @graphql-hive/plugin-aws-sigv4

## 3.0.3
### Patch Changes



- [#2871](https://github.com/graphql-hive/gateway/pull/2871) [`c8c5814`](https://github.com/graphql-hive/gateway/commit/c8c58146d215f216f79ba6dc69a7fbb17c605a35) Thanks [@Urigo](https://github.com/Urigo)! - Update `@graphql-mesh/utils` to `^0.108.5` and `@graphql-mesh/fusion-runtime` to `^3.0.15`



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

## 3.0.2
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

## 3.0.1
### Patch Changes



- [#2800](https://github.com/graphql-hive/gateway/pull/2800) [`9db2abf`](https://github.com/graphql-hive/gateway/commit/9db2abf342979f1f710b3677b9d5e0bd9c3452da) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Respond with an error after the `onMissingHeaders`, `onExpired` and `onSignatureMismatch` callbacks return. Use `enabled` or `onBeforeParse` to skip validation for specific requests.

## 3.0.0
### Major Changes



- [#2670](https://github.com/graphql-hive/gateway/pull/2670) [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Drop GraphQL v15 (and older) support. Only GraphQL v16 and v17 are supported now.
  
  Upgrade to `graphql@^16` or `graphql@^17`. Hive Gateway packages require `graphql@^16.9.0` or later.
  
  `@graphql-tools/stitch` no longer reads legacy `#` comment descriptions (`commentDescriptions`, removed in GraphQL v16) from type definitions; use string descriptions (`"""..."""`) instead.


- [#2670](https://github.com/graphql-hive/gateway/pull/2670) [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Drop Node.js 20 support. The minimum supported Node.js version is now 22.15.0.
  
  Upgrade to Node.js 22.15.0 or later.

### Patch Changes

- Updated dependencies [[`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`abde25d`](https://github.com/graphql-hive/gateway/commit/abde25d02f1cf0494210121b0aa6426513ac90e3), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2)]:
  - @graphql-mesh/fusion-runtime@2.0.0

## 2.0.80
### Patch Changes



- [#2779](https://github.com/graphql-hive/gateway/pull/2779) [`923f786`](https://github.com/graphql-hive/gateway/commit/923f786ebe6c2c158ecab3e65ee1039240815a5d) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Validate incoming AWS SigV4 signatures for GraphQL operations over WebSockets
  
  WebSocket operations do not go through the request parsing phase, so the plugin validates the WebSocket upgrade request before executing each operation. Unsigned WebSocket clients are rejected the same way unsigned HTTP requests are.
- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.15.1

## 2.0.79
### Patch Changes

- Updated dependencies [[`5cb2482`](https://github.com/graphql-hive/gateway/commit/5cb2482881397af69c81111f04797ff8adbc12c8)]:
  - @graphql-mesh/fusion-runtime@1.15.0

## 2.0.78
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.14.2

## 2.0.77
### Patch Changes

- Updated dependencies [[`5e70bc4`](https://github.com/graphql-hive/gateway/commit/5e70bc4a40a265ef5750fcd4b695474627d3bc46)]:
  - @graphql-mesh/fusion-runtime@1.14.1

## 2.0.76
### Patch Changes

- Updated dependencies [[`c3d7794`](https://github.com/graphql-hive/gateway/commit/c3d77944aea67b53a18cd3688dc3a5dd6aae75be)]:
  - @graphql-mesh/fusion-runtime@1.14.0

## 2.0.75
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.13.5

## 2.0.74
### Patch Changes

- Updated dependencies [[`e288224`](https://github.com/graphql-hive/gateway/commit/e28822460e2189e3b1e112bf2ad9072d68c01f90)]:
  - @graphql-mesh/fusion-runtime@1.13.4

## 2.0.73
### Patch Changes

- Updated dependencies [[`cc5870d`](https://github.com/graphql-hive/gateway/commit/cc5870de856effe1e277b79ee2cd87bd046179a2)]:
  - @graphql-mesh/fusion-runtime@1.13.3

## 2.0.72
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.13.2

## 2.0.71
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.13.1

## 2.0.70
### Patch Changes



- [`62175b8`](https://github.com/graphql-hive/gateway/commit/62175b81b04237825372370de04dbdc11c239a01) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Use semver dependencies matched by minor

- Updated dependencies [[`befdb8e`](https://github.com/graphql-hive/gateway/commit/befdb8e3e352650c9f6c4e5fbeadfcf3615ee6ae)]:
  - @graphql-mesh/fusion-runtime@1.13.0

## 2.0.69
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.12.3

## 2.0.68
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.12.2

## 2.0.67
### Patch Changes



- [`fd2a194`](https://github.com/graphql-hive/gateway/commit/fd2a194f309c6e7e2b52cd82c0e3aee28e1d79e4) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Verify incoming AWS SigV4 request bodies against the signed `x-amz-content-sha256` value

## 2.0.66
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.12.1

## 2.0.65
### Patch Changes

- Updated dependencies [[`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830), [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830)]:
  - @graphql-mesh/fusion-runtime@1.12.0

## 2.0.64
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.11.10

## 2.0.63
### Patch Changes

- Updated dependencies [[`48e4ab3`](https://github.com/graphql-hive/gateway/commit/48e4ab36ac50dbd29c4855bb8087989b128e4351)]:
  - @graphql-mesh/fusion-runtime@1.11.9

## 2.0.62
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.11.8

## 2.0.61
### Patch Changes

- Updated dependencies [[`091fcd2`](https://github.com/graphql-hive/gateway/commit/091fcd282af0842d24cdb994c8e0a0d635e8c1e2)]:
  - @graphql-mesh/fusion-runtime@1.11.7

## 2.0.60
### Patch Changes

- Updated dependencies [[`530eca8`](https://github.com/graphql-hive/gateway/commit/530eca85a7745d53145ced209b6b2ce4b3798e1c)]:
  - @graphql-mesh/fusion-runtime@1.11.6

## 2.0.59
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.11.5

## 2.0.58
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.11.4

## 2.0.57
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.11.3

## 2.0.56
### Patch Changes

- Updated dependencies [[`6f2c3b6`](https://github.com/graphql-hive/gateway/commit/6f2c3b64b05f6ba17928fd098915c2167f3daedc), [`6f2c3b6`](https://github.com/graphql-hive/gateway/commit/6f2c3b64b05f6ba17928fd098915c2167f3daedc)]:
  - @graphql-mesh/fusion-runtime@1.11.2

## 2.0.55
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.11.1

## 2.0.54
### Patch Changes

- Updated dependencies [[`65ecf28`](https://github.com/graphql-hive/gateway/commit/65ecf2829c379e1d3758b6ee61e83728ba9dd99f)]:
  - @graphql-mesh/fusion-runtime@1.11.0

## 2.0.53
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.10.10

## 2.0.52
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.10.9

## 2.0.51
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.10.8

## 2.0.50
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.10.7

## 2.0.49
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.10.6

## 2.0.48
### Patch Changes

- Updated dependencies [[`952f37f`](https://github.com/graphql-hive/gateway/commit/952f37f76bb4c48c135a3ea38e1c9555278b59fa)]:
  - @graphql-mesh/fusion-runtime@1.10.5

## 2.0.47
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.10.4

## 2.0.46
### Patch Changes

- Updated dependencies [[`2ccae41`](https://github.com/graphql-hive/gateway/commit/2ccae416160689bbdb2db06d1930d5e4e6c1ecac)]:
  - @graphql-mesh/fusion-runtime@1.10.3

## 2.0.45
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.10.2

## 2.0.44
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.10.1

## 2.0.43
### Patch Changes

- Updated dependencies [[`4db5afa`](https://github.com/graphql-hive/gateway/commit/4db5afadfc3703d7f0228140f5297ed1c99df967)]:
  - @graphql-mesh/fusion-runtime@1.9.0

## 2.0.42
### Patch Changes

- Updated dependencies [[`e5bf019`](https://github.com/graphql-hive/gateway/commit/e5bf01939712eae423f94642469cebb0b69ac4eb), [`e5bf019`](https://github.com/graphql-hive/gateway/commit/e5bf01939712eae423f94642469cebb0b69ac4eb)]:
  - @graphql-mesh/fusion-runtime@1.8.10

## 2.0.41
### Patch Changes

- Updated dependencies [[`6ac955d`](https://github.com/graphql-hive/gateway/commit/6ac955d2910fba67f5177681262dcd9b7ef3f079)]:
  - @graphql-mesh/fusion-runtime@1.8.9

## 2.0.40
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.8.8

## 2.0.39
### Patch Changes

- Updated dependencies [[`3645fe7`](https://github.com/graphql-hive/gateway/commit/3645fe7930fc026c33aea6d70aaf66cfd0f61d38)]:
  - @graphql-mesh/fusion-runtime@1.8.7

## 2.0.38
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.8.6

## 2.0.37
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.8.5

## 2.0.36
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.8.4

## 2.0.35
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.8.3

## 2.0.34
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.8.2

## 2.0.33
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.8.1

## 2.0.32
### Patch Changes

- Updated dependencies [[`4e626d4`](https://github.com/graphql-hive/gateway/commit/4e626d4cd2f1a6050a30b1219f5b5408ff56b3a6), [`08c9da2`](https://github.com/graphql-hive/gateway/commit/08c9da28af4587aa823f3b7a10af493fa87dab87)]:
  - @graphql-mesh/fusion-runtime@1.8.0

## 2.0.31
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.7.1

## 2.0.30
### Patch Changes

- Updated dependencies [[`5468882`](https://github.com/graphql-hive/gateway/commit/5468882253927113fa22030bceb265a31101792e)]:
  - @graphql-mesh/fusion-runtime@1.7.0

## 2.0.29
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.11

## 2.0.28
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.10

## 2.0.27
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.9

## 2.0.26
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.8

## 2.0.25
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.7

## 2.0.24
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.6

## 2.0.23
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.5

## 2.0.22
### Patch Changes

- Updated dependencies [[`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f)]:
  - @graphql-mesh/fusion-runtime@1.6.4

## 2.0.21
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.3

## 2.0.20
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.2

## 2.0.19
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.6.1

## 2.0.18
### Patch Changes

- Updated dependencies [[`bc6cddd`](https://github.com/graphql-hive/gateway/commit/bc6cddd1c53a012dd02a1d8a7217a28e65cc6ae9)]:
  - @graphql-mesh/fusion-runtime@1.6.0

## 2.0.17
### Patch Changes



- [#1683](https://github.com/graphql-hive/gateway/pull/1683) [`4801627`](https://github.com/graphql-hive/gateway/commit/4801627ef16e963bed0052d0f071879004614a14) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.928.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.928.0) (from `^3.927.0`, in `dependencies`)


- [#1691](https://github.com/graphql-hive/gateway/pull/1691) [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.929.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.929.0) (from `^3.928.0`, in `dependencies`)


- [#1694](https://github.com/graphql-hive/gateway/pull/1694) [`095aaf1`](https://github.com/graphql-hive/gateway/commit/095aaf1af4b675f4eb7687fe1fc11ea48239c34d) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.930.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.930.0) (from `^3.929.0`, in `dependencies`)


- [#1696](https://github.com/graphql-hive/gateway/pull/1696) [`ca1dc52`](https://github.com/graphql-hive/gateway/commit/ca1dc52dd144f45d8415d9db3326ec9f21dda2c8) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.931.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.931.0) (from `^3.930.0`, in `dependencies`)
- Updated dependencies [[`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb)]:
  - @graphql-mesh/fusion-runtime@1.5.1

## 2.0.16
### Patch Changes

- Updated dependencies [[`073a078`](https://github.com/graphql-hive/gateway/commit/073a078c8cdbdd4ec33fdb9d3aeb4955fbcfb103)]:
  - @graphql-mesh/fusion-runtime@1.5.0

## 2.0.15
### Patch Changes



- [#1676](https://github.com/graphql-hive/gateway/pull/1676) [`b6bab96`](https://github.com/graphql-hive/gateway/commit/b6bab969ec9ab4aec45740f0ebfccf3bca0fa976) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.927.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.927.0) (from `^3.926.0`, in `dependencies`)
- Updated dependencies [[`3fbf360`](https://github.com/graphql-hive/gateway/commit/3fbf3602bedbc4c4bb1947fcdca60bc27789ceb7)]:
  - @graphql-mesh/fusion-runtime@1.4.3

## 2.0.14
### Patch Changes



- [#1608](https://github.com/graphql-hive/gateway/pull/1608) [`9c789fb`](https://github.com/graphql-hive/gateway/commit/9c789fb11f6de80e781ff056cb5b98c548938bea) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.925.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.925.0) (from `^3.908.0`, in `dependencies`)


- [#1659](https://github.com/graphql-hive/gateway/pull/1659) [`810e12b`](https://github.com/graphql-hive/gateway/commit/810e12bd5d24f90ade73f3b257a16277d2731355) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.922.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.922.0) (from `^3.921.0`, in `dependencies`)


- [#1667](https://github.com/graphql-hive/gateway/pull/1667) [`155d423`](https://github.com/graphql-hive/gateway/commit/155d4236f2c02e0778d3eb1ee50b94c000f8b852) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.925.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.925.0) (from `^3.922.0`, in `dependencies`)


- [#1672](https://github.com/graphql-hive/gateway/pull/1672) [`3f6b99d`](https://github.com/graphql-hive/gateway/commit/3f6b99d152cbcc17d4ec3c97bc48dae452982151) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.926.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.926.0) (from `^3.925.0`, in `dependencies`)
- Updated dependencies [[`9c789fb`](https://github.com/graphql-hive/gateway/commit/9c789fb11f6de80e781ff056cb5b98c548938bea), [`27789de`](https://github.com/graphql-hive/gateway/commit/27789de7967cb5299d471c00434591f309b978ff), [`d678113`](https://github.com/graphql-hive/gateway/commit/d678113debfe28095ed6e09c2abba4451a42608a), [`1bfac64`](https://github.com/graphql-hive/gateway/commit/1bfac649f00f1b5ac830813030cec64522fea29f), [`3f6b99d`](https://github.com/graphql-hive/gateway/commit/3f6b99d152cbcc17d4ec3c97bc48dae452982151)]:
  - @graphql-mesh/fusion-runtime@1.4.2

## 2.0.13
### Patch Changes



- [#1654](https://github.com/graphql-hive/gateway/pull/1654) [`efed5e0`](https://github.com/graphql-hive/gateway/commit/efed5e0c257edcacb51dae7f670c2026a747a851) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.921.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.921.0) (from `^3.920.0`, in `dependencies`)
- Updated dependencies [[`efed5e0`](https://github.com/graphql-hive/gateway/commit/efed5e0c257edcacb51dae7f670c2026a747a851)]:
  - @graphql-mesh/fusion-runtime@1.4.1

## 2.0.12
### Patch Changes



- [#1645](https://github.com/graphql-hive/gateway/pull/1645) [`bcadf1c`](https://github.com/graphql-hive/gateway/commit/bcadf1cee54b62ed13fbcc02d3e6624eddea707b) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.920.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.920.0) (from `^3.916.0`, in `dependencies`)
- Updated dependencies [[`aa1cb63`](https://github.com/graphql-hive/gateway/commit/aa1cb635583e41ed0f8ebe7ae4897feedec50a71), [`af7a7de`](https://github.com/graphql-hive/gateway/commit/af7a7de0ebd81a5b41702052a3ddf466f5d84437)]:
  - @graphql-mesh/fusion-runtime@1.4.0

## 2.0.11
### Patch Changes



- [#1605](https://github.com/graphql-hive/gateway/pull/1605) [`19a6cc4`](https://github.com/graphql-hive/gateway/commit/19a6cc45572afdfdae8d6daf6340da489ddd6b0f) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.908.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.908.0) (from `^3.907.0`, in `dependencies`)


- [#1616](https://github.com/graphql-hive/gateway/pull/1616) [`40139dc`](https://github.com/graphql-hive/gateway/commit/40139dcdc257785acba3126e22451b5688ff7773) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.913.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.913.0) (from `^3.908.0`, in `dependencies`)


- [#1623](https://github.com/graphql-hive/gateway/pull/1623) [`b0cf7bb`](https://github.com/graphql-hive/gateway/commit/b0cf7bbb3ec1c1c1d18e7b064b2d9d7d2f8c9a2e) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.914.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.914.0) (from `^3.913.0`, in `dependencies`)


- [#1625](https://github.com/graphql-hive/gateway/pull/1625) [`357d931`](https://github.com/graphql-hive/gateway/commit/357d931a715d58e7a70072e325774e650bf27446) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.916.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.916.0) (from `^3.914.0`, in `dependencies`)


- [#1626](https://github.com/graphql-hive/gateway/pull/1626) [`02d9ec4`](https://github.com/graphql-hive/gateway/commit/02d9ec4f760b54e40dc1791685d047440de59f69) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.916.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.916.0) (from `^3.914.0`, in `dependencies`)
- Updated dependencies [[`a8458b2`](https://github.com/graphql-hive/gateway/commit/a8458b24e71fda37a515eaf9ac9af43a73e7823f)]:
  - @graphql-mesh/fusion-runtime@1.3.0

## 2.0.10
### Patch Changes



- [#1593](https://github.com/graphql-hive/gateway/pull/1593) [`b535a8c`](https://github.com/graphql-hive/gateway/commit/b535a8cbac463e39c896e582692a282b22d6e84f) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.906.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.906.0) (from `^3.901.0`, in `dependencies`)


- [#1596](https://github.com/graphql-hive/gateway/pull/1596) [`055fd6b`](https://github.com/graphql-hive/gateway/commit/055fd6bd52d0f35f009abe03fdc049e1132f5815) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.907.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.907.0) (from `^3.906.0`, in `dependencies`)

## 2.0.9
### Patch Changes



- [#1572](https://github.com/graphql-hive/gateway/pull/1572) [`a79f81e`](https://github.com/graphql-hive/gateway/commit/a79f81e04b17fcd089eff5839f4f6797c2ae1274) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.899.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.899.0) (from `^3.896.0`, in `dependencies`)


- [#1578](https://github.com/graphql-hive/gateway/pull/1578) [`91a848b`](https://github.com/graphql-hive/gateway/commit/91a848bf2db0b65f2751aaf0b2ebea9ae580e66d) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.901.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.901.0) (from `^3.899.0`, in `dependencies`)
- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.2.5

## 2.0.8
### Patch Changes



- [#1548](https://github.com/graphql-hive/gateway/pull/1548) [`f6938a5`](https://github.com/graphql-hive/gateway/commit/f6938a5d20009351e7f9d3888925152826dabf38) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.894.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.894.0) (from `^3.893.0`, in `dependencies`)


- [#1554](https://github.com/graphql-hive/gateway/pull/1554) [`9c610b9`](https://github.com/graphql-hive/gateway/commit/9c610b989099f84ddb2a14a9846b4d13c957a444) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.895.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.895.0) (from `^3.894.0`, in `dependencies`)


- [#1559](https://github.com/graphql-hive/gateway/pull/1559) [`a6a203c`](https://github.com/graphql-hive/gateway/commit/a6a203c90a0303c487661d1b8740fdde041fb313) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.896.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.896.0) (from `^3.895.0`, in `dependencies`)

## 2.0.7
### Patch Changes



- [#1541](https://github.com/graphql-hive/gateway/pull/1541) [`5e511ca`](https://github.com/graphql-hive/gateway/commit/5e511ca9cc555577936bba942c8b3ff0796b015e) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.893.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.893.0) (from `^3.891.0`, in `dependencies`)
- Updated dependencies [[`5e511ca`](https://github.com/graphql-hive/gateway/commit/5e511ca9cc555577936bba942c8b3ff0796b015e)]:
  - @graphql-mesh/fusion-runtime@1.2.4

## 2.0.6
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.2.3

## 2.0.5
### Patch Changes



- [#1511](https://github.com/graphql-hive/gateway/pull/1511) [`706b6f4`](https://github.com/graphql-hive/gateway/commit/706b6f47f1e06ec2460d7ae11307108ce08e2607) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.890.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.890.0) (from `^3.888.0`, in `dependencies`)


- [#1523](https://github.com/graphql-hive/gateway/pull/1523) [`bb2621c`](https://github.com/graphql-hive/gateway/commit/bb2621ce85c42ccbc97c6ca128f959bcb2bb6475) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.891.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.891.0) (from `^3.890.0`, in `dependencies`)
- Updated dependencies [[`d7b48a7`](https://github.com/graphql-hive/gateway/commit/d7b48a778344145478f0d3e1e1e188124181f0f2)]:
  - @graphql-mesh/fusion-runtime@1.2.2

## 2.0.4
### Patch Changes



- [#1473](https://github.com/graphql-hive/gateway/pull/1473) [`838ffec`](https://github.com/graphql-hive/gateway/commit/838ffecb2ad3d4ef6bbb65607a56302cb45e2f14) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@whatwg-node/promise-helpers@^1.3.2` ↗︎](https://www.npmjs.com/package/@whatwg-node/promise-helpers/v/1.3.2) (from `^1.3.0`, in `dependencies`)


- [#1484](https://github.com/graphql-hive/gateway/pull/1484) [`950ebd1`](https://github.com/graphql-hive/gateway/commit/950ebd1d1686846b59b555695c1738e25fd3268e) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.883.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.883.0) (from `^3.882.0`, in `dependencies`)


- [#1495](https://github.com/graphql-hive/gateway/pull/1495) [`fe99f74`](https://github.com/graphql-hive/gateway/commit/fe99f74dd11fdf2928ca7080d4d2e5dfd1e2f18e) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.888.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.888.0) (from `^3.883.0`, in `dependencies`)
- Updated dependencies [[`838ffec`](https://github.com/graphql-hive/gateway/commit/838ffecb2ad3d4ef6bbb65607a56302cb45e2f14)]:
  - @graphql-mesh/fusion-runtime@1.2.1

## 2.0.3
### Patch Changes

- Updated dependencies [[`bcb9407`](https://github.com/graphql-hive/gateway/commit/bcb94071daccb1698439d364ccc37146aa4c5032), [`6495780`](https://github.com/graphql-hive/gateway/commit/6495780516c11e6668ab827113b7edfb6379b5f2)]:
  - @graphql-mesh/fusion-runtime@1.2.0

## 2.0.2
### Patch Changes



- [#1452](https://github.com/graphql-hive/gateway/pull/1452) [`b0e5568`](https://github.com/graphql-hive/gateway/commit/b0e55688d4fc22d0bfbf664de52e78e9642d7014) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@aws-sdk/client-sts@^3.882.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.882.0) (from `^3.858.0`, in `dependencies`)
- Updated dependencies [[`ab05e3f`](https://github.com/graphql-hive/gateway/commit/ab05e3f899b017067e0eb42301516d4fdf3b816d), [`b0e5568`](https://github.com/graphql-hive/gateway/commit/b0e55688d4fc22d0bfbf664de52e78e9642d7014), [`b6f985b`](https://github.com/graphql-hive/gateway/commit/b6f985b0456ba7556cc299368892ffc5f7d4817e), [`b6f985b`](https://github.com/graphql-hive/gateway/commit/b6f985b0456ba7556cc299368892ffc5f7d4817e)]:
  - @graphql-mesh/fusion-runtime@1.1.0

## 2.0.1
### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@1.0.1

## 2.0.0
### Major Changes



- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Drop Node 18 support
  
  Least supported Node version is now v20.

### Patch Changes



- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Fixed subgraph name being lost when execution requests get batched together.

- Updated dependencies [[`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a)]:
  - @graphql-mesh/fusion-runtime@1.0.0

## 1.0.19
### Patch Changes

- Updated dependencies [[`5aefad2`](https://github.com/graphql-hive/gateway/commit/5aefad2ac4abe40fd1cb141218bd2679b3e0047d), [`fe9b42f`](https://github.com/graphql-hive/gateway/commit/fe9b42f02ca6e3fbe6defd83e21e283dedf7481a), [`e5eb881`](https://github.com/graphql-hive/gateway/commit/e5eb881e8a063accc55b750e613f4baefa21dda5)]:
  - @graphql-mesh/fusion-runtime@0.12.0

## 1.0.18

### Patch Changes

- [#1370](https://github.com/graphql-hive/gateway/pull/1370) [`bed67a6`](https://github.com/graphql-hive/gateway/commit/bed67a6eaf57b2aa6c7d08d1137b3bd8c4d4b066) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@aws-sdk/client-sts@^3.858.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.858.0) (from `^3.857.0`, in `dependencies`)

- Updated dependencies [[`a832e7b`](https://github.com/graphql-hive/gateway/commit/a832e7bf9a8f92c48fb9df8ca1bff5a008dcf420)]:
  - @graphql-mesh/fusion-runtime@0.11.20

## 1.0.17

### Patch Changes

- [#1367](https://github.com/graphql-hive/gateway/pull/1367) [`bfe2ac7`](https://github.com/graphql-hive/gateway/commit/bfe2ac7fbb40b3a1fc22c8be9d52b95c68ee4fe3) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@aws-sdk/client-sts@^3.857.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.857.0) (from `^3.848.0`, in `dependencies`)

- [#1368](https://github.com/graphql-hive/gateway/pull/1368) [`a6aeed2`](https://github.com/graphql-hive/gateway/commit/a6aeed298de71271e59f86d3effc14ae0f65c703) Thanks [@ardatan](https://github.com/ardatan)! - Support `Promise` as a result of `outgoing`;

  So you can use credentials providers from `@aws-sdk/credential-providers` package.
  [See more](https://www.npmjs.com/package/@aws-sdk/credential-providers#fromnodeproviderchain).

  ```ts
  import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
  import { defineConfig } from '@graphql-hive/gateway';

  const config = defineConfig({
    plugins: [
      useAWSSigv4({
        outgoing: fromNodeProviderChain({
          // This provider accepts any input of fromEnv(), fromSSO(), fromTokenFile(),
          // fromIni(), fromProcess(), fromInstanceMetadata(), fromContainerMetadata()
          // that exist in the default credential chain.

          // Optional client overrides. This is passed to an inner credentials client
          // that may be STS, SSO, or other instantiated to resolve the credentials.
          // Region and profile are inherited from the upper client if present
          // unless overridden, so it should not be necessary to set those.
          //
          // Warning: setting a region here may override the region set in
          // the config file for the selected profile if profile-based
          // credentials are used.
          clientConfig: {},
        }),
      }),
    ],
  });
  ```

- Updated dependencies [[`8e37851`](https://github.com/graphql-hive/gateway/commit/8e3785194d97edbe82c7fce316104b81bb0362f1)]:
  - @graphql-mesh/fusion-runtime@0.11.19

## 1.0.16

### Patch Changes

- [#1321](https://github.com/graphql-hive/gateway/pull/1321) [`6215001`](https://github.com/graphql-hive/gateway/commit/6215001b1d650ad865331661532bcc4f7bad6b40) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@aws-sdk/client-sts@^3.844.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.844.0) (from `^3.828.0`, in `dependencies`)

- [#1344](https://github.com/graphql-hive/gateway/pull/1344) [`a71236d`](https://github.com/graphql-hive/gateway/commit/a71236d6ba356741bc85fe27757bea45576dcf1a) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@aws-sdk/client-sts@^3.848.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.848.0) (from `^3.844.0`, in `dependencies`)

- [#1333](https://github.com/graphql-hive/gateway/pull/1333) [`ffa3753`](https://github.com/graphql-hive/gateway/commit/ffa3753ccb9045c5b2d62af05edc7f1d78336cb3) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Isomorphic environment variable getter with truthy value parsing

- Updated dependencies [[`7dafdeb`](https://github.com/graphql-hive/gateway/commit/7dafdebc803e49373fe9d53997113483e512fdb0), [`6215001`](https://github.com/graphql-hive/gateway/commit/6215001b1d650ad865331661532bcc4f7bad6b40), [`a71236d`](https://github.com/graphql-hive/gateway/commit/a71236d6ba356741bc85fe27757bea45576dcf1a)]:
  - @graphql-mesh/fusion-runtime@0.11.18

## 1.0.15

### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@0.11.17

## 1.0.14

### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@0.11.16

## 1.0.13

### Patch Changes

- [#1217](https://github.com/graphql-hive/gateway/pull/1217) [`931d576`](https://github.com/graphql-hive/gateway/commit/931d5763c1f8c6d7fdc299bd87a634fecdd70b15) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@aws-sdk/client-sts@^3.825.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.825.0) (from `^3.823.0`, in `dependencies`)

- [#1225](https://github.com/graphql-hive/gateway/pull/1225) [`3dc8ab2`](https://github.com/graphql-hive/gateway/commit/3dc8ab25d40b6a6191c1b4185e97882caef4e8d6) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@aws-sdk/client-sts@^3.826.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.826.0) (from `^3.825.0`, in `dependencies`)

- [#1233](https://github.com/graphql-hive/gateway/pull/1233) [`ed323fa`](https://github.com/graphql-hive/gateway/commit/ed323fa06d196c1df128a493006238078bf69fc6) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@aws-sdk/client-sts@^3.828.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.828.0) (from `^3.826.0`, in `dependencies`)

- Updated dependencies [[`29f537f`](https://github.com/graphql-hive/gateway/commit/29f537f7dfcf17f3911efd5845d7af1e532d2e85), [`3d24beb`](https://github.com/graphql-hive/gateway/commit/3d24beb7b15fd8109f86bbb3dfd514f6b8202741)]:
  - @graphql-mesh/fusion-runtime@0.11.15

## 1.0.12

### Patch Changes

- [#1195](https://github.com/graphql-hive/gateway/pull/1195) [`cdc959c`](https://github.com/graphql-hive/gateway/commit/cdc959c57dd770fd5f0bcd05a5de7e3102dacfe2) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@aws-sdk/client-sts@^3.821.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.821.0) (from `^3.817.0`, in `dependencies`)

- [#1203](https://github.com/graphql-hive/gateway/pull/1203) [`4bab6a3`](https://github.com/graphql-hive/gateway/commit/4bab6a3048cd6a9b20b221d625ed94a1e2cf8689) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@aws-sdk/client-sts@^3.823.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.823.0) (from `^3.821.0`, in `dependencies`)

## 1.0.11

### Patch Changes

- [#1156](https://github.com/graphql-hive/gateway/pull/1156) [`fb74009`](https://github.com/graphql-hive/gateway/commit/fb740098652dba2e9107981d1f4e362143478451) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@aws-sdk/client-sts@^3.817.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.817.0) (from `^3.758.0`, in `dependencies`)

- Updated dependencies [[`fb74009`](https://github.com/graphql-hive/gateway/commit/fb740098652dba2e9107981d1f4e362143478451)]:
  - @graphql-mesh/fusion-runtime@0.11.14

## 1.0.10

### Patch Changes

- Updated dependencies [[`88c9369`](https://github.com/graphql-hive/gateway/commit/88c9369abfdcb8e5ed8331c12a42a90e3b6b211b)]:
  - @graphql-mesh/fusion-runtime@0.11.13

## 1.0.9

### Patch Changes

- Updated dependencies [[`2dc5fd8`](https://github.com/graphql-hive/gateway/commit/2dc5fd89a292811e7ea845d14e0ddacecfa83e9f)]:
  - @graphql-mesh/fusion-runtime@0.11.12

## 1.0.8

### Patch Changes

- Updated dependencies [[`e6dfbcd`](https://github.com/graphql-hive/gateway/commit/e6dfbcd4d1d2ebbdb7c5454b691b1be2b9c466b3)]:
  - @graphql-mesh/fusion-runtime@0.11.11

## 1.0.7

### Patch Changes

- [#1045](https://github.com/graphql-hive/gateway/pull/1045) [`da47a0e`](https://github.com/graphql-hive/gateway/commit/da47a0effcc0e3c2b934bc97ab10e6e86ef8cd93) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Update graphql-yoga and whatwg-node packages

  In light of https://github.com/ardatan/whatwg-node/pull/2305. Please upgrade as soon as possible!

- Updated dependencies [[`9a120c8`](https://github.com/graphql-hive/gateway/commit/9a120c85ac67654f63e374cf420ac4b73da21228), [`da47a0e`](https://github.com/graphql-hive/gateway/commit/da47a0effcc0e3c2b934bc97ab10e6e86ef8cd93), [`da47a0e`](https://github.com/graphql-hive/gateway/commit/da47a0effcc0e3c2b934bc97ab10e6e86ef8cd93)]:
  - @graphql-mesh/fusion-runtime@0.11.10

## 1.0.6

### Patch Changes

- Updated dependencies [[`7d771d8`](https://github.com/graphql-hive/gateway/commit/7d771d89ff6d731b1025acfc5eb197541a6d5d35), [`c7ea2c5`](https://github.com/graphql-hive/gateway/commit/c7ea2c5ae71b6b338ef22edd927a3fc93803965f), [`7d771d8`](https://github.com/graphql-hive/gateway/commit/7d771d89ff6d731b1025acfc5eb197541a6d5d35)]:
  - @graphql-mesh/fusion-runtime@0.11.9

## 1.0.5

### Patch Changes

- Updated dependencies []:
  - @graphql-mesh/fusion-runtime@0.11.8

## 1.0.4

### Patch Changes

- Updated dependencies [[`ab96392`](https://github.com/graphql-hive/gateway/commit/ab96392b3561de62cf6a57280e4c3ac0ec98d88b)]:
  - @graphql-mesh/fusion-runtime@0.11.7

## 1.0.3

### Patch Changes

- [#532](https://github.com/graphql-hive/gateway/pull/532) [`4e33933`](https://github.com/graphql-hive/gateway/commit/4e339333945f4c4547d9ae719e67b4671fe89f04) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - dependencies updates:
  - Updated dependency [`@whatwg-node/promise-helpers@^1.3.0` ↗︎](https://www.npmjs.com/package/@whatwg-node/promise-helpers/v/1.3.0) (from `^1.2.5`, in `dependencies`)

- Updated dependencies [[`4e33933`](https://github.com/graphql-hive/gateway/commit/4e339333945f4c4547d9ae719e67b4671fe89f04), [`3003ae2`](https://github.com/graphql-hive/gateway/commit/3003ae2545148f75edf0ddca5e84c7b527176713)]:
  - @graphql-mesh/fusion-runtime@0.11.6

## 1.0.2

### Patch Changes

- [#862](https://github.com/graphql-hive/gateway/pull/862) [`278618a`](https://github.com/graphql-hive/gateway/commit/278618a1383a01016041ce0a40adec8803c62448) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  - Updated dependency [`@whatwg-node/promise-helpers@^1.2.5` ↗︎](https://www.npmjs.com/package/@whatwg-node/promise-helpers/v/1.2.5) (from `^1.2.4`, in `dependencies`)

- Updated dependencies [[`278618a`](https://github.com/graphql-hive/gateway/commit/278618a1383a01016041ce0a40adec8803c62448)]:
  - @graphql-mesh/fusion-runtime@0.11.5

## 1.0.1

### Patch Changes

- Updated dependencies [[`115a1f1`](https://github.com/graphql-hive/gateway/commit/115a1f16791e5de39b14a41b375d061113844a1b)]:
  - @graphql-mesh/fusion-runtime@0.11.4

## 1.0.0

### Major Changes

- [#746](https://github.com/graphql-hive/gateway/pull/746) [`09de0ba`](https://github.com/graphql-hive/gateway/commit/09de0bae281be40f8d8cc462d9c447d03141a5fa) Thanks [@ardatan](https://github.com/ardatan)! - Support for subgraph request authentication via [AWS Signature Version 4 (SigV4)](https://docs.aws.amazon.com/AmazonS3/latest/API/sig-v4-authenticating-requests.html)

  Also it supports incoming request authentication via AWS Sigv4 by mimicing AWS APIs' behavior.

  [Learn more about this feature](https://graphql-hive.com/docs/gateway/other-features/security/aws-sigv4))

### Patch Changes

- [#759](https://github.com/graphql-hive/gateway/pull/759) [`817486d`](https://github.com/graphql-hive/gateway/commit/817486ddfb82590028e3775870c1fb5835766a24) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  - Added dependency [`@aws-sdk/client-sts@^3.758.0` ↗︎](https://www.npmjs.com/package/@aws-sdk/client-sts/v/3.758.0) (to `dependencies`)

- [#782](https://github.com/graphql-hive/gateway/pull/782) [`890f16a`](https://github.com/graphql-hive/gateway/commit/890f16afb352987f0565658f338022f9db3b4e3d) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  - Added dependency [`@whatwg-node/promise-helpers@^1.2.4` ↗︎](https://www.npmjs.com/package/@whatwg-node/promise-helpers/v/1.2.4) (to `dependencies`)

- Updated dependencies [[`e393337`](https://github.com/graphql-hive/gateway/commit/e393337ecb40beffb79748b19b5aa8f2fd9197b7), [`6334b2e`](https://github.com/graphql-hive/gateway/commit/6334b2e5d4942693121ab7d44a96fa80408aace1), [`c54a080`](https://github.com/graphql-hive/gateway/commit/c54a080b8b9c477ed55dd7c23fc8fcae9139bec8), [`002fc95`](https://github.com/graphql-hive/gateway/commit/002fc95c446470943de4d0ef1457850277c3d8aa), [`33f7dfd`](https://github.com/graphql-hive/gateway/commit/33f7dfdb10eef2a1e7f6dffe0ce6e4bb3cc7c2c6), [`0451e82`](https://github.com/graphql-hive/gateway/commit/0451e82446a83a17f9fd4b285da240fb00f1c162)]:
  - @graphql-mesh/fusion-runtime@0.11.3
