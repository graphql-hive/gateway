# @graphql-hive/nestjs

## 3.0.10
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
- Updated dependencies [[`c8c5814`](https://github.com/graphql-hive/gateway/commit/c8c58146d215f216f79ba6dc69a7fbb17c605a35), [`f920ffd`](https://github.com/graphql-hive/gateway/commit/f920ffdd430cb21e621a55756062ba344a8652ef)]:
  - @graphql-hive/gateway@3.5.0

## 3.0.9
### Patch Changes

- Updated dependencies [[`381cf82`](https://github.com/graphql-hive/gateway/commit/381cf823ad34322743efa4b3631adf672e13d5a4)]:
  - @graphql-hive/gateway@3.4.0

## 3.0.8
### Patch Changes

- Updated dependencies [[`24e84cd`](https://github.com/graphql-hive/gateway/commit/24e84cdcaf4b53f3e55937f483d6564acf2ffc95)]:
  - @graphql-hive/gateway@3.3.0

## 3.0.7
### Patch Changes

- Updated dependencies [[`07f6901`](https://github.com/graphql-hive/gateway/commit/07f69016ea61897fbb6c7ceaf9503dd956998371)]:
  - @graphql-hive/gateway@3.2.1

## 3.0.6
### Patch Changes

- Updated dependencies [[`d86db33`](https://github.com/graphql-hive/gateway/commit/d86db3330249084a914bbbe8efc6cf179fc9e860)]:
  - @graphql-hive/gateway@3.2.0

## 3.0.5
### Patch Changes

- Updated dependencies [[`7c65ada`](https://github.com/graphql-hive/gateway/commit/7c65ada6ffcc1d1dc765461e33c46002e24ac008), [`7c65ada`](https://github.com/graphql-hive/gateway/commit/7c65ada6ffcc1d1dc765461e33c46002e24ac008)]:
  - @graphql-hive/gateway@3.1.2

## 3.0.4
### Patch Changes

- Updated dependencies [[`0152308`](https://github.com/graphql-hive/gateway/commit/015230816bac11f0f227136fb0686779163294e1)]:
  - @graphql-hive/gateway@3.1.1

## 3.0.3
### Patch Changes

- Updated dependencies [[`0a677b2`](https://github.com/graphql-hive/gateway/commit/0a677b27df82112632b4cf998ef29b05ad37790f), [`0b24099`](https://github.com/graphql-hive/gateway/commit/0b24099aa7fb645c944368741f78979cf0a158d8), [`8df54d4`](https://github.com/graphql-hive/gateway/commit/8df54d4b7249b198c4e5d5fb068c69c96153cea2)]:
  - @graphql-hive/gateway@3.1.0

## 3.0.2
### Patch Changes



- [#2799](https://github.com/graphql-hive/gateway/pull/2799) [`d81a6d6`](https://github.com/graphql-hive/gateway/commit/d81a6d6540d168bc442fe1ec15a78141d22eea24) Thanks [@jfairley](https://github.com/jfairley)! - Put a fetch `request` in the context of graphql-ws operations
  
  The driver's graphql-ws context had only `req` and `socket`, so anything reading `context.request` failed for WebSocket operations. With the logger at `debug`, for example, Yoga's "Processing GraphQL Parameters" line reads `request.url`, and every WebSocket operation failed with `Cannot read properties of undefined (reading 'url')`. The context now includes `request`, as it does in the gateway's own Node server.
- Updated dependencies []:
  - @graphql-hive/gateway@3.0.2

## 3.0.1
### Patch Changes



- [`ba33691`](https://github.com/graphql-hive/gateway/commit/ba33691e1b9c31b13532a9f5c41e0711e40ed3a2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Apply plugins configured through gateway options consistently regardless of other driver options.

- Updated dependencies []:
  - @graphql-hive/gateway@3.0.1

## 3.0.0
### Major Changes



- [#2670](https://github.com/graphql-hive/gateway/pull/2670) [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Drop GraphQL v15 (and older) support. Only GraphQL v16 and v17 are supported now.
  
  Upgrade to `graphql@^16` or `graphql@^17`. Hive Gateway packages require `graphql@^16.9.0` or later.
  
  `@graphql-tools/stitch` no longer reads legacy `#` comment descriptions (`commentDescriptions`, removed in GraphQL v16) from type definitions; use string descriptions (`"""..."""`) instead.


- [#2775](https://github.com/graphql-hive/gateway/pull/2775) [`d5a8f90`](https://github.com/graphql-hive/gateway/commit/d5a8f9020e3ee7c03f4392ceb5dafbf068b8e390) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Support NestJS 12 and the `@nestjs/platform-node` HTTP adapter. Drop NestJS 10 and 11 support.
  
  `HiveGatewayDriver` now accepts the `@nestjs/platform-node` adapter (`getType() === 'node'`), alongside Express and Fastify. The adapter's `NodeRequest` and `NodeResponse` are available as `req` and `res` in the GraphQL context.
  
  The peer dependencies are now `@nestjs/common@^12`, `@nestjs/graphql@^14`, and `graphql@^16.11.0 || ^17.0.0` (the range `@nestjs/graphql` 14 requires). Upgrade NestJS to 12 and `@nestjs/graphql` to 14.
  
  `@nestjs/graphql` 14 removed `subscriptions-transport-ws`, so the driver no longer configures it. `installSubscriptionHandlers: true` already registered `graphql-ws`, and still does. Only apps that set `subscriptions: { 'subscriptions-transport-ws': ... }` must change: use `subscriptions: { 'graphql-ws': true }`, and move clients to the `graphql-transport-ws` protocol.
  
  Closes [#2747](https://github.com/graphql-hive/gateway/issues/2747)


- [#2670](https://github.com/graphql-hive/gateway/pull/2670) [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Drop Node.js 20 support. The minimum supported Node.js version is now 22.15.0.
  
  Upgrade to Node.js 22.15.0 or later.


- [#2670](https://github.com/graphql-hive/gateway/pull/2670) [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Align with GraphQL Yoga 6 / GraphQL Tools majors / whatwg-node: stop using removed helpers.
  
  | Removed | Replacement |
  | --- | --- |
  | `createGraphQLError` | `new GraphQLError(...)` |
  | `YogaLogger` / `createLogger` / `yoga.logger` | `Logger` / `yoga.log` |
  | `crypto` from `@whatwg-node/fetch` | platform `crypto` (Node >=22.15); Gateway still exposes it on `fetchAPI` for Yoga 5 peers |
  | `mapMaybePromise` and related utils re-exports | `@whatwg-node/promise-helpers` (`handleMaybePromise`, …) |
  | `createDeferred` / `createDeferredPromise` | `Promise.withResolvers()` |
  
  See [graphql-tools#8515](https://github.com/ardatan/graphql-tools/pull/8515) and [yoga#4623](https://github.com/graphql-hive/graphql-yoga/pull/4623).

### Patch Changes

- Updated dependencies [[`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`84aec50`](https://github.com/graphql-hive/gateway/commit/84aec505a6623155781b91b764d39abeea301434), [`4eb4a6c`](https://github.com/graphql-hive/gateway/commit/4eb4a6c89176a04a38ced9cd99608e6c639fd5ee), [`84aec50`](https://github.com/graphql-hive/gateway/commit/84aec505a6623155781b91b764d39abeea301434), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`5144835`](https://github.com/graphql-hive/gateway/commit/51448354ac5c0a3369b051a6fc0708a2461cd212), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2)]:
  - @graphql-hive/gateway@3.0.0
  - @graphql-hive/logger@2.0.0

## 2.1.16
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.15.13

## 2.1.15
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.15.12

## 2.1.14
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.15.11

## 2.1.13
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.15.10

## 2.1.12
### Patch Changes

- Updated dependencies [[`5267e90`](https://github.com/graphql-hive/gateway/commit/5267e90a49891730ffb29ab599badd11dc01ce4f), [`5267e90`](https://github.com/graphql-hive/gateway/commit/5267e90a49891730ffb29ab599badd11dc01ce4f)]:
  - @graphql-hive/logger@1.2.0
  - @graphql-hive/gateway@2.15.9

## 2.1.11
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.15.8

## 2.1.10
### Patch Changes



- [`e288224`](https://github.com/graphql-hive/gateway/commit/e28822460e2189e3b1e112bf2ad9072d68c01f90) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^12.1.0` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/12.1.0) (from `^12.0.1`, in `dependencies`)
- Updated dependencies [[`e288224`](https://github.com/graphql-hive/gateway/commit/e28822460e2189e3b1e112bf2ad9072d68c01f90)]:
  - @graphql-hive/gateway@2.15.7

## 2.1.9
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.15.6

## 2.1.8
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.15.5

## 2.1.7
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.15.4

## 2.1.6
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.15.3

## 2.1.5
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.15.2

## 2.1.4
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.15.1

## 2.1.3
### Patch Changes

- Updated dependencies [[`f549a09`](https://github.com/graphql-hive/gateway/commit/f549a099824d1eb37a7a77f321db766e16b2f0fd), [`c0e1c7d`](https://github.com/graphql-hive/gateway/commit/c0e1c7dff4432eb0483de0d89d10ba506ecaa819)]:
  - @graphql-hive/gateway@2.15.0

## 2.1.2
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.14.2

## 2.1.1
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.14.1

## 2.1.0
### Minor Changes



- [#2604](https://github.com/graphql-hive/gateway/pull/2604) [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Support GraphQL 16 with @graphql-tools/utils v12
  
  Preserves GraphQL 16 compatibility while upgrading to `@graphql-tools/utils` v12, `@graphql-tools/executor` v2, and the compatible `@graphql-tools/schema` and `@graphql-tools/merge` releases. Consumers now receive consistent resolver and execution request types without conflicts between different GraphQL Tools versions.
  
  Stitched and delegated operations handle the new executor variable result shape correctly, including variables used by directives. Resolver execution also supports the executor's cancellation and asynchronous work helpers while remaining compatible with the GraphQL 16 `GraphQLResolveInfo` API.

### Patch Changes



- [#2604](https://github.com/graphql-hive/gateway/pull/2604) [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^12.0.1` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/12.0.1) (from `^11.0.0`, in `dependencies`)
- Updated dependencies [[`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830), [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830)]:
  - @graphql-hive/gateway@2.14.0

## 2.0.97
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.13.2

## 2.0.96
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.13.1

## 2.0.95
### Patch Changes

- Updated dependencies [[`f8ad168`](https://github.com/graphql-hive/gateway/commit/f8ad168710bc228758cbeb483281f2e21cb3d709)]:
  - @graphql-hive/gateway@2.13.0

## 2.0.94
### Patch Changes



- [#2549](https://github.com/graphql-hive/gateway/pull/2549) [`091fcd2`](https://github.com/graphql-hive/gateway/commit/091fcd282af0842d24cdb994c8e0a0d635e8c1e2) Thanks [@dotansimha](https://github.com/dotansimha)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.107.1` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.107.1) (from `^0.105.0`, in `dependencies`)
- Updated dependencies [[`e5fa81f`](https://github.com/graphql-hive/gateway/commit/e5fa81f6e1fab2c9b296ae35903ac780abfc1470), [`091fcd2`](https://github.com/graphql-hive/gateway/commit/091fcd282af0842d24cdb994c8e0a0d635e8c1e2), [`98403d3`](https://github.com/graphql-hive/gateway/commit/98403d3cb90fa9e49f84178d2bce73477242d314), [`e5fa81f`](https://github.com/graphql-hive/gateway/commit/e5fa81f6e1fab2c9b296ae35903ac780abfc1470)]:
  - @graphql-hive/gateway@2.12.0

## 2.0.93
### Patch Changes

- Updated dependencies [[`60111ef`](https://github.com/graphql-hive/gateway/commit/60111ef99f36a6285ba4feb5d31077838d1c1dbe), [`60111ef`](https://github.com/graphql-hive/gateway/commit/60111ef99f36a6285ba4feb5d31077838d1c1dbe)]:
  - @graphql-hive/gateway@2.11.2

## 2.0.92
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.11.1

## 2.0.91
### Patch Changes



- [#2328](https://github.com/graphql-hive/gateway/pull/2328) [`530eca8`](https://github.com/graphql-hive/gateway/commit/530eca85a7745d53145ced209b6b2ce4b3798e1c) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.105.0` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.105.0) (from `^0.104.28`, in `dependencies`)
- Updated dependencies [[`530eca8`](https://github.com/graphql-hive/gateway/commit/530eca85a7745d53145ced209b6b2ce4b3798e1c), [`530eca8`](https://github.com/graphql-hive/gateway/commit/530eca85a7745d53145ced209b6b2ce4b3798e1c)]:
  - @graphql-hive/gateway@2.11.0

## 2.0.90
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.10.10

## 2.0.89
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.10.9

## 2.0.88
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.10.8

## 2.0.87
### Patch Changes

- Updated dependencies [[`6f2c3b6`](https://github.com/graphql-hive/gateway/commit/6f2c3b64b05f6ba17928fd098915c2167f3daedc)]:
  - @graphql-hive/gateway@2.10.7

## 2.0.86
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.10.6

## 2.0.85
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.10.5

## 2.0.84
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.10.4

## 2.0.83
### Patch Changes

- Updated dependencies [[`2337cb9`](https://github.com/graphql-hive/gateway/commit/2337cb917efd72626c319d952f7713bf3da676d6), [`2337cb9`](https://github.com/graphql-hive/gateway/commit/2337cb917efd72626c319d952f7713bf3da676d6)]:
  - @graphql-hive/gateway@2.10.3
  - @graphql-hive/logger@1.1.1

## 2.0.82
### Patch Changes

- Updated dependencies [[`71ac628`](https://github.com/graphql-hive/gateway/commit/71ac628faedacbe1f3254d7085af02929d04e3f0)]:
  - @graphql-hive/gateway@2.10.2

## 2.0.81
### Patch Changes

- Updated dependencies [[`736a7dd`](https://github.com/graphql-hive/gateway/commit/736a7ddfd8f9d1a5a57f009d6dbc062b2686d38a)]:
  - @graphql-hive/gateway@2.10.1

## 2.0.80
### Patch Changes

- Updated dependencies [[`6ff1264`](https://github.com/graphql-hive/gateway/commit/6ff126445d61f595262ea52b067bf257bf043d53), [`bff3ce4`](https://github.com/graphql-hive/gateway/commit/bff3ce44180bbc232dae0387e705f196a0838875), [`6ff1264`](https://github.com/graphql-hive/gateway/commit/6ff126445d61f595262ea52b067bf257bf043d53), [`6ff1264`](https://github.com/graphql-hive/gateway/commit/6ff126445d61f595262ea52b067bf257bf043d53), [`6ff1264`](https://github.com/graphql-hive/gateway/commit/6ff126445d61f595262ea52b067bf257bf043d53), [`6ff1264`](https://github.com/graphql-hive/gateway/commit/6ff126445d61f595262ea52b067bf257bf043d53)]:
  - @graphql-hive/gateway@2.10.0

## 2.0.79
### Patch Changes

- Updated dependencies [[`43bc433`](https://github.com/graphql-hive/gateway/commit/43bc433e9752cefad9f8b8646610ce71b9751ecf)]:
  - @graphql-hive/gateway@2.9.0

## 2.0.78
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.8.5

## 2.0.77
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.8.4

## 2.0.76
### Patch Changes

- Updated dependencies [[`45f935d`](https://github.com/graphql-hive/gateway/commit/45f935d7a064777b5c0c2933d7fa062f4550434d)]:
  - @graphql-hive/gateway@2.8.3

## 2.0.75
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.8.2

## 2.0.74
### Patch Changes

- Updated dependencies [[`952f37f`](https://github.com/graphql-hive/gateway/commit/952f37f76bb4c48c135a3ea38e1c9555278b59fa), [`952f37f`](https://github.com/graphql-hive/gateway/commit/952f37f76bb4c48c135a3ea38e1c9555278b59fa)]:
  - @graphql-hive/gateway@2.8.1

## 2.0.73
### Patch Changes

- Updated dependencies [[`3c06982`](https://github.com/graphql-hive/gateway/commit/3c069825e3b4a9ceda4b9a059d8466eea7570ee0), [`3f40d06`](https://github.com/graphql-hive/gateway/commit/3f40d066f03e516d552a70ab0c9c472206612fe3), [`72dfa84`](https://github.com/graphql-hive/gateway/commit/72dfa840ebaaabfad277c6562f86b219dc825ba1), [`3f40d06`](https://github.com/graphql-hive/gateway/commit/3f40d066f03e516d552a70ab0c9c472206612fe3), [`6a2b04f`](https://github.com/graphql-hive/gateway/commit/6a2b04f82d3b0521e3166bc43db1355541d6265d)]:
  - @graphql-hive/gateway@2.8.0

## 2.0.72
### Patch Changes



- [#2341](https://github.com/graphql-hive/gateway/pull/2341) [`2ccae41`](https://github.com/graphql-hive/gateway/commit/2ccae416160689bbdb2db06d1930d5e4e6c1ecac) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.28` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.28) (from `^0.104.27`, in `dependencies`)
- Updated dependencies [[`2ccae41`](https://github.com/graphql-hive/gateway/commit/2ccae416160689bbdb2db06d1930d5e4e6c1ecac)]:
  - @graphql-hive/gateway@2.7.2

## 2.0.71
### Patch Changes

- Updated dependencies [[`42e915d`](https://github.com/graphql-hive/gateway/commit/42e915d02ec76414ac55be34c66c4c9fb8aa3f98)]:
  - @graphql-hive/gateway@2.7.1

## 2.0.70
### Patch Changes

- Updated dependencies [[`3909859`](https://github.com/graphql-hive/gateway/commit/39098594500e37c4f5514a414e2dd9659dfb4ad2), [`c9231af`](https://github.com/graphql-hive/gateway/commit/c9231afdcc8c84dd3cddfe8bfe109900d06c1bcc), [`3909859`](https://github.com/graphql-hive/gateway/commit/39098594500e37c4f5514a414e2dd9659dfb4ad2), [`98553c9`](https://github.com/graphql-hive/gateway/commit/98553c9674dbd5fc61425b14411fd6765719ef88)]:
  - @graphql-hive/gateway@2.7.0

## 2.0.69
### Patch Changes

- Updated dependencies [[`5b5cce1`](https://github.com/graphql-hive/gateway/commit/5b5cce1791f2aa3cf892f206eea5a6967b7a82db)]:
  - @graphql-hive/gateway@2.5.28

## 2.0.68
### Patch Changes

- Updated dependencies [[`e5bf019`](https://github.com/graphql-hive/gateway/commit/e5bf01939712eae423f94642469cebb0b69ac4eb), [`e5bf019`](https://github.com/graphql-hive/gateway/commit/e5bf01939712eae423f94642469cebb0b69ac4eb)]:
  - @graphql-hive/gateway@2.5.27

## 2.0.67
### Patch Changes

- Updated dependencies [[`d844b9e`](https://github.com/graphql-hive/gateway/commit/d844b9e60ecc7eb4a9acc8827367e7e35d4b5a7b), [`b525338`](https://github.com/graphql-hive/gateway/commit/b525338b6d046685674bcd3982087ba7e3376afd)]:
  - @graphql-hive/gateway@2.5.26

## 2.0.66
### Patch Changes



- [#2249](https://github.com/graphql-hive/gateway/pull/2249) [`6ac955d`](https://github.com/graphql-hive/gateway/commit/6ac955d2910fba67f5177681262dcd9b7ef3f079) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.27` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.27) (from `^0.104.16`, in `dependencies`)
- Updated dependencies [[`6ac955d`](https://github.com/graphql-hive/gateway/commit/6ac955d2910fba67f5177681262dcd9b7ef3f079)]:
  - @graphql-hive/gateway@2.5.25

## 2.0.65
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.5.24

## 2.0.64
### Patch Changes

- Updated dependencies [[`82af7d7`](https://github.com/graphql-hive/gateway/commit/82af7d718ea487e5dd3cca55e371ac7297e5098b)]:
  - @graphql-hive/gateway@2.5.23

## 2.0.63
### Patch Changes

- Updated dependencies [[`36840e6`](https://github.com/graphql-hive/gateway/commit/36840e69b532b0465fcf1dec706e31f4e7706297)]:
  - @graphql-hive/gateway@2.5.22

## 2.0.62
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.5.21

## 2.0.61
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.5.20

## 2.0.60
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.5.19

## 2.0.59
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.5.18

## 2.0.58
### Patch Changes

- Updated dependencies [[`e28a4f7`](https://github.com/graphql-hive/gateway/commit/e28a4f727791bf2fb32a3d9f3343068d67214cf9)]:
  - @graphql-hive/gateway@2.5.17

## 2.0.57
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.5.16

## 2.0.56
### Patch Changes

- Updated dependencies [[`21c44cb`](https://github.com/graphql-hive/gateway/commit/21c44cb15c6b90960b5ccc48920c561e276f1e86)]:
  - @graphql-hive/gateway@2.5.15

## 2.0.55
### Patch Changes

- Updated dependencies [[`c2ebe02`](https://github.com/graphql-hive/gateway/commit/c2ebe025d2905c2b517c19dbfee0e09f61cc2036)]:
  - @graphql-hive/gateway@2.5.14

## 2.0.54
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.5.13

## 2.0.53
### Patch Changes

- Updated dependencies [[`f35b57a`](https://github.com/graphql-hive/gateway/commit/f35b57ab3d03053ed52d5d57f86e42f54d8ff613)]:
  - @graphql-hive/gateway@2.5.12

## 2.0.52
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.5.11

## 2.0.51
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.5.10

## 2.0.50
### Patch Changes

- Updated dependencies [[`37cb0e2`](https://github.com/graphql-hive/gateway/commit/37cb0e255a399822658474c6d3adb62d65be7856)]:
  - @graphql-hive/gateway@2.5.9

## 2.0.49
### Patch Changes

- Updated dependencies [[`cd81bf1`](https://github.com/graphql-hive/gateway/commit/cd81bf1393e151bf56749e2fc23787517edeb469)]:
  - @graphql-hive/gateway@2.5.8

## 2.0.48
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.5.7

## 2.0.47
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.5.6

## 2.0.46
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.5.5

## 2.0.45
### Patch Changes

- Updated dependencies [[`77def08`](https://github.com/graphql-hive/gateway/commit/77def088b7e5e170b3745a86a0d2d7b5596217f7)]:
  - @graphql-hive/gateway@2.5.4

## 2.0.44
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.5.3

## 2.0.43
### Patch Changes

- Updated dependencies [[`3aa5385`](https://github.com/graphql-hive/gateway/commit/3aa53851349cfa50622d1f717b96ec2c6005eb41)]:
  - @graphql-hive/gateway@2.5.2

## 2.0.42
### Patch Changes

- Updated dependencies [[`c75fd0a`](https://github.com/graphql-hive/gateway/commit/c75fd0a64730ab07a3a7115748841025e312f335)]:
  - @graphql-hive/logger@1.1.0
  - @graphql-hive/gateway@2.5.1

## 2.0.41
### Patch Changes

- Updated dependencies [[`3866e36`](https://github.com/graphql-hive/gateway/commit/3866e3632d93a517a67b1ed6f0deab0a20bac374)]:
  - @graphql-hive/gateway@2.5.0

## 2.0.40
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.4.3

## 2.0.39
### Patch Changes

- Updated dependencies [[`f5a5c41`](https://github.com/graphql-hive/gateway/commit/f5a5c41ddfc9044c27bc4568df5588b98d617b89)]:
  - @graphql-hive/gateway@2.4.2

## 2.0.38
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.4.1

## 2.0.37
### Patch Changes

- Updated dependencies [[`18898ba`](https://github.com/graphql-hive/gateway/commit/18898ba551750257d9a0bdfdcc3b0576960b8658), [`88ca1bf`](https://github.com/graphql-hive/gateway/commit/88ca1bfbaf58bd83eab6ec86b6cdc4375608e881)]:
  - @graphql-hive/gateway@2.4.0

## 2.0.36
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.3.3

## 2.0.35
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.3.2

## 2.0.34
### Patch Changes

- Updated dependencies [[`0697fc4`](https://github.com/graphql-hive/gateway/commit/0697fc4f0ea7a72130e9f8918480b015cad506ff), [`86ba497`](https://github.com/graphql-hive/gateway/commit/86ba497484e228bc11b6072da264cdb953374f10)]:
  - @graphql-hive/gateway@2.3.1

## 2.0.33
### Patch Changes

- Updated dependencies [[`d1f04c1`](https://github.com/graphql-hive/gateway/commit/d1f04c1df610e54592f02fdf7212f92fb3357d32), [`d1f04c1`](https://github.com/graphql-hive/gateway/commit/d1f04c1df610e54592f02fdf7212f92fb3357d32)]:
  - @graphql-hive/gateway@2.3.0

## 2.0.32
### Patch Changes

- Updated dependencies [[`29b86e4`](https://github.com/graphql-hive/gateway/commit/29b86e4dfe38a217a19d25012f0f2125bc1634bb), [`34b913d`](https://github.com/graphql-hive/gateway/commit/34b913d99d3719f7063e6570bd1ad180dc3ad9e9), [`f321cbd`](https://github.com/graphql-hive/gateway/commit/f321cbdf87bc68bbf6770bec963c86e2a35b50bf)]:
  - @graphql-hive/gateway@2.2.3
  - @graphql-hive/logger@1.0.10

## 2.0.31
### Patch Changes



- [#1842](https://github.com/graphql-hive/gateway/pull/1842) [`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^11.0.0` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/11.0.0) (from `^10.10.3`, in `dependencies`)
- Updated dependencies [[`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f)]:
  - @graphql-hive/gateway@2.2.2

## 2.0.30
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.2.1

## 2.0.29
### Patch Changes

- Updated dependencies [[`c913e6c`](https://github.com/graphql-hive/gateway/commit/c913e6cfec407d4d2da5b264d38047a9df8e09f0), [`c913e6c`](https://github.com/graphql-hive/gateway/commit/c913e6cfec407d4d2da5b264d38047a9df8e09f0), [`071b1e0`](https://github.com/graphql-hive/gateway/commit/071b1e0e5a8cc04bc2815fd8e77c5549727f7bb7), [`071b1e0`](https://github.com/graphql-hive/gateway/commit/071b1e0e5a8cc04bc2815fd8e77c5549727f7bb7)]:
  - @graphql-hive/gateway@2.2.0

## 2.0.28
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.1.23

## 2.0.27
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.1.22

## 2.0.26
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.1.21

## 2.0.25
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.1.20

## 2.0.24
### Patch Changes

- Updated dependencies [[`b449b05`](https://github.com/graphql-hive/gateway/commit/b449b0523eb1aef32235bdd74f1aacaa750f67c6)]:
  - @graphql-hive/gateway@2.1.19

## 2.0.23
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.1.18

## 2.0.22
### Patch Changes



- [#1691](https://github.com/graphql-hive/gateway/pull/1691) [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^10.10.3` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.10.3) (from `^10.10.1`, in `dependencies`)
- Updated dependencies [[`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb), [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb), [`eabd0f0`](https://github.com/graphql-hive/gateway/commit/eabd0f0b8e42ddd9137c903f489b1d76ee8ebeb0), [`471364a`](https://github.com/graphql-hive/gateway/commit/471364a61ad8d4e8b52dfd744c583797b6f6c8eb)]:
  - @graphql-hive/gateway@2.1.17
  - @graphql-hive/logger@1.0.9

## 2.0.21
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.1.16

## 2.0.20
### Patch Changes



- [#1677](https://github.com/graphql-hive/gateway/pull/1677) [`3fbf360`](https://github.com/graphql-hive/gateway/commit/3fbf3602bedbc4c4bb1947fcdca60bc27789ceb7) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.16` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.16) (from `^0.104.15`, in `dependencies`)
- Updated dependencies [[`3fbf360`](https://github.com/graphql-hive/gateway/commit/3fbf3602bedbc4c4bb1947fcdca60bc27789ceb7)]:
  - @graphql-hive/gateway@2.1.15

## 2.0.19
### Patch Changes



- [#1608](https://github.com/graphql-hive/gateway/pull/1608) [`9c789fb`](https://github.com/graphql-hive/gateway/commit/9c789fb11f6de80e781ff056cb5b98c548938bea) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.14` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.14) (from `^0.104.13`, in `dependencies`)
  - Updated dependency [`@graphql-tools/utils@^10.10.1` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.10.1) (from `^10.9.1`, in `dependencies`)


- [#1662](https://github.com/graphql-hive/gateway/pull/1662) [`27789de`](https://github.com/graphql-hive/gateway/commit/27789de7967cb5299d471c00434591f309b978ff) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^10.10.1` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.10.1) (from `^10.10.0`, in `dependencies`)


- [#1669](https://github.com/graphql-hive/gateway/pull/1669) [`1bfac64`](https://github.com/graphql-hive/gateway/commit/1bfac649f00f1b5ac830813030cec64522fea29f) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.15` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.15) (from `^0.104.14`, in `dependencies`)
- Updated dependencies [[`9c789fb`](https://github.com/graphql-hive/gateway/commit/9c789fb11f6de80e781ff056cb5b98c548938bea), [`27789de`](https://github.com/graphql-hive/gateway/commit/27789de7967cb5299d471c00434591f309b978ff), [`d678113`](https://github.com/graphql-hive/gateway/commit/d678113debfe28095ed6e09c2abba4451a42608a), [`d355e9b`](https://github.com/graphql-hive/gateway/commit/d355e9b73227804f75944ca4836aef2a57251b0e), [`1bfac64`](https://github.com/graphql-hive/gateway/commit/1bfac649f00f1b5ac830813030cec64522fea29f), [`49e3623`](https://github.com/graphql-hive/gateway/commit/49e362308a09837561b6b509a822d6b62237c54e), [`3f6b99d`](https://github.com/graphql-hive/gateway/commit/3f6b99d152cbcc17d4ec3c97bc48dae452982151), [`1f58197`](https://github.com/graphql-hive/gateway/commit/1f58197a60882c79430e59638b9396071137a221), [`9c789fb`](https://github.com/graphql-hive/gateway/commit/9c789fb11f6de80e781ff056cb5b98c548938bea)]:
  - @graphql-hive/gateway@2.1.14
  - @graphql-hive/logger@1.0.8

## 2.0.18
### Patch Changes



- [#1654](https://github.com/graphql-hive/gateway/pull/1654) [`efed5e0`](https://github.com/graphql-hive/gateway/commit/efed5e0c257edcacb51dae7f670c2026a747a851) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^10.10.0` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.10.0) (from `^10.9.1`, in `dependencies`)
- Updated dependencies [[`efed5e0`](https://github.com/graphql-hive/gateway/commit/efed5e0c257edcacb51dae7f670c2026a747a851)]:
  - @graphql-hive/gateway@2.1.13

## 2.0.17
### Patch Changes



- [#1637](https://github.com/graphql-hive/gateway/pull/1637) [`aa1cb63`](https://github.com/graphql-hive/gateway/commit/aa1cb635583e41ed0f8ebe7ae4897feedec50a71) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.14` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.14) (from `^0.104.13`, in `dependencies`)
- Updated dependencies [[`0e68c01`](https://github.com/graphql-hive/gateway/commit/0e68c01f53fa32ada1575ff7a0b4d31bbe48193b), [`aa1cb63`](https://github.com/graphql-hive/gateway/commit/aa1cb635583e41ed0f8ebe7ae4897feedec50a71)]:
  - @graphql-hive/gateway@2.1.12

## 2.0.16
### Patch Changes

- Updated dependencies [[`c449385`](https://github.com/graphql-hive/gateway/commit/c449385cf7a80efbc0387798ab7a86a12f51d3d9), [`b0cf7bb`](https://github.com/graphql-hive/gateway/commit/b0cf7bbb3ec1c1c1d18e7b064b2d9d7d2f8c9a2e)]:
  - @graphql-hive/gateway@2.1.11
  - @graphql-hive/logger@1.0.7

## 2.0.15
### Patch Changes

- Updated dependencies [[`b08458f`](https://github.com/graphql-hive/gateway/commit/b08458f2a240e2bd8330aa6b14740b087072ead1)]:
  - @graphql-hive/gateway@2.1.10

## 2.0.14
### Patch Changes

- Updated dependencies [[`a79f81e`](https://github.com/graphql-hive/gateway/commit/a79f81e04b17fcd089eff5839f4f6797c2ae1274), [`883cd5a`](https://github.com/graphql-hive/gateway/commit/883cd5af9bc9badd0adc5596eb6a8cad741a3cb4), [`91a848b`](https://github.com/graphql-hive/gateway/commit/91a848bf2db0b65f2751aaf0b2ebea9ae580e66d), [`458db4c`](https://github.com/graphql-hive/gateway/commit/458db4cb53960d92ce81a148aaf63671bf7b01ee)]:
  - @graphql-hive/gateway@2.1.9
  - @graphql-hive/logger@1.0.6

## 2.0.13
### Patch Changes

- Updated dependencies [[`f6938a5`](https://github.com/graphql-hive/gateway/commit/f6938a5d20009351e7f9d3888925152826dabf38), [`1a0d955`](https://github.com/graphql-hive/gateway/commit/1a0d955e5679d923342ed539f7447ab9a8ae9277)]:
  - @graphql-hive/gateway@2.1.8

## 2.0.12
### Patch Changes

- Updated dependencies [[`5e511ca`](https://github.com/graphql-hive/gateway/commit/5e511ca9cc555577936bba942c8b3ff0796b015e), [`5e511ca`](https://github.com/graphql-hive/gateway/commit/5e511ca9cc555577936bba942c8b3ff0796b015e)]:
  - @graphql-hive/gateway@2.1.7
  - @graphql-hive/logger@1.0.5

## 2.0.11
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.1.6

## 2.0.10
### Patch Changes



- [#1524](https://github.com/graphql-hive/gateway/pull/1524) [`d7b48a7`](https://github.com/graphql-hive/gateway/commit/d7b48a778344145478f0d3e1e1e188124181f0f2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.13` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.13) (from `^0.104.12`, in `dependencies`)
- Updated dependencies [[`d7b48a7`](https://github.com/graphql-hive/gateway/commit/d7b48a778344145478f0d3e1e1e188124181f0f2), [`bb2621c`](https://github.com/graphql-hive/gateway/commit/bb2621ce85c42ccbc97c6ca128f959bcb2bb6475), [`d7b48a7`](https://github.com/graphql-hive/gateway/commit/d7b48a778344145478f0d3e1e1e188124181f0f2), [`7ab184c`](https://github.com/graphql-hive/gateway/commit/7ab184c07543889e443cae3237a9e718b7af1980)]:
  - @graphql-hive/gateway@2.1.5
  - @graphql-hive/logger@1.0.4

## 2.0.9
### Patch Changes

- Updated dependencies [[`8080944`](https://github.com/graphql-hive/gateway/commit/8080944849e65d18203b4ca39be6a991d7bf6aaa), [`1fcec98`](https://github.com/graphql-hive/gateway/commit/1fcec98172ea58f009cdf41c34921494ecfd07fc)]:
  - @graphql-hive/gateway@2.1.4

## 2.0.8
### Patch Changes



- [#1473](https://github.com/graphql-hive/gateway/pull/1473) [`838ffec`](https://github.com/graphql-hive/gateway/commit/838ffecb2ad3d4ef6bbb65607a56302cb45e2f14) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@whatwg-node/promise-helpers@^1.3.2` ↗︎](https://www.npmjs.com/package/@whatwg-node/promise-helpers/v/1.3.2) (from `^1.3.0`, in `dependencies`)
- Updated dependencies [[`3751dbf`](https://github.com/graphql-hive/gateway/commit/3751dbf6a47fdb0312de41d72483862c6416c5db), [`950ebd1`](https://github.com/graphql-hive/gateway/commit/950ebd1d1686846b59b555695c1738e25fd3268e), [`fe99f74`](https://github.com/graphql-hive/gateway/commit/fe99f74dd11fdf2928ca7080d4d2e5dfd1e2f18e)]:
  - @graphql-hive/gateway@2.1.3
  - @graphql-hive/logger@1.0.3

## 2.0.7
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.1.2

## 2.0.6
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.1.1

## 2.0.5
### Patch Changes

- Updated dependencies [[`bcb9407`](https://github.com/graphql-hive/gateway/commit/bcb94071daccb1698439d364ccc37146aa4c5032), [`0061547`](https://github.com/graphql-hive/gateway/commit/006154724f12de114eea2fedbb84cb15e312a12a), [`6495780`](https://github.com/graphql-hive/gateway/commit/6495780516c11e6668ab827113b7edfb6379b5f2)]:
  - @graphql-hive/gateway@2.1.0

## 2.0.4
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.0.4

## 2.0.3
### Patch Changes



- [#1450](https://github.com/graphql-hive/gateway/pull/1450) [`ab05e3f`](https://github.com/graphql-hive/gateway/commit/ab05e3f899b017067e0eb42301516d4fdf3b816d) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.11` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.11) (from `^0.104.8`, in `dependencies`)


- [#1455](https://github.com/graphql-hive/gateway/pull/1455) [`b6f985b`](https://github.com/graphql-hive/gateway/commit/b6f985b0456ba7556cc299368892ffc5f7d4817e) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.12` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.12) (from `^0.104.11`, in `dependencies`)
- Updated dependencies [[`ab05e3f`](https://github.com/graphql-hive/gateway/commit/ab05e3f899b017067e0eb42301516d4fdf3b816d), [`b0e5568`](https://github.com/graphql-hive/gateway/commit/b0e55688d4fc22d0bfbf664de52e78e9642d7014), [`b6f985b`](https://github.com/graphql-hive/gateway/commit/b6f985b0456ba7556cc299368892ffc5f7d4817e), [`b0e5568`](https://github.com/graphql-hive/gateway/commit/b0e55688d4fc22d0bfbf664de52e78e9642d7014), [`b6f985b`](https://github.com/graphql-hive/gateway/commit/b6f985b0456ba7556cc299368892ffc5f7d4817e), [`b0e5568`](https://github.com/graphql-hive/gateway/commit/b0e55688d4fc22d0bfbf664de52e78e9642d7014)]:
  - @graphql-hive/gateway@2.0.3
  - @graphql-hive/logger@1.0.2

## 2.0.2
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@2.0.2

## 2.0.1
### Patch Changes

- Updated dependencies [[`2b3946f`](https://github.com/graphql-hive/gateway/commit/2b3946f418b0fb018ca792ff6a2c14fef7abb01d)]:
  - @graphql-hive/gateway@2.0.1

## 2.0.0
### Major Changes



- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Drop Node 18 support
  
  Least supported Node version is now v20.


- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Introduce and use the new Hive Logger
  
  - [Read more about it on the Hive Logger documentation here.](https://the-guild.dev/graphql/hive/docs/logger)
  
  - If coming from Hive Gateway v1, [read the migration guide here.](https://the-guild.dev/graphql/hive/docs/migration-guides/gateway-v1-v2)

### Patch Changes



- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - dependencies updates:
  
  - Added dependency [`@graphql-hive/logger@workspace:^` ↗︎](https://www.npmjs.com/package/@graphql-hive/logger/v/workspace:^) (to `dependencies`)


- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - dependencies updates:
  
  - Added dependency [`@graphql-hive/logger@workspace:^` ↗︎](https://www.npmjs.com/package/@graphql-hive/logger/v/workspace:^) (to `dependencies`)
- Updated dependencies [[`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a)]:
  - @graphql-hive/gateway@2.0.0
  - @graphql-hive/logger@1.0.1

## 1.0.23
### Patch Changes



- [#1408](https://github.com/graphql-hive/gateway/pull/1408) [`5aefad2`](https://github.com/graphql-hive/gateway/commit/5aefad2ac4abe40fd1cb141218bd2679b3e0047d) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.8` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.8) (from `^0.104.7`, in `dependencies`)
- Updated dependencies [[`5aefad2`](https://github.com/graphql-hive/gateway/commit/5aefad2ac4abe40fd1cb141218bd2679b3e0047d), [`fe9b42f`](https://github.com/graphql-hive/gateway/commit/fe9b42f02ca6e3fbe6defd83e21e283dedf7481a)]:
  - @graphql-hive/gateway@1.16.4

## 1.0.22

### Patch Changes

- [#1383](https://github.com/graphql-hive/gateway/pull/1383) [`a832e7b`](https://github.com/graphql-hive/gateway/commit/a832e7bf9a8f92c48fb9df8ca1bff5a008dcf420) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@graphql-mesh/types@^0.104.7` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.7) (from `^0.104.5`, in `dependencies`)

- Updated dependencies [[`a832e7b`](https://github.com/graphql-hive/gateway/commit/a832e7bf9a8f92c48fb9df8ca1bff5a008dcf420)]:
  - @graphql-hive/gateway@1.16.3

## 1.0.21

### Patch Changes

- [#1358](https://github.com/graphql-hive/gateway/pull/1358) [`8e37851`](https://github.com/graphql-hive/gateway/commit/8e3785194d97edbe82c7fce316104b81bb0362f1) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@graphql-tools/utils@^10.9.1` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.9.1) (from `^10.9.0`, in `dependencies`)

- Updated dependencies [[`8e37851`](https://github.com/graphql-hive/gateway/commit/8e3785194d97edbe82c7fce316104b81bb0362f1), [`a6aeed2`](https://github.com/graphql-hive/gateway/commit/a6aeed298de71271e59f86d3effc14ae0f65c703)]:
  - @graphql-hive/gateway@1.16.2

## 1.0.20

### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@1.16.1

## 1.0.19

### Patch Changes

- [#1344](https://github.com/graphql-hive/gateway/pull/1344) [`a71236d`](https://github.com/graphql-hive/gateway/commit/a71236d6ba356741bc85fe27757bea45576dcf1a) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@graphql-tools/utils@^10.9.0` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.9.0) (from `^10.8.1`, in `dependencies`)

- [#1333](https://github.com/graphql-hive/gateway/pull/1333) [`ffa3753`](https://github.com/graphql-hive/gateway/commit/ffa3753ccb9045c5b2d62af05edc7f1d78336cb3) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Isomorphic environment variable getter with truthy value parsing

- Updated dependencies [[`7dafdeb`](https://github.com/graphql-hive/gateway/commit/7dafdebc803e49373fe9d53997113483e512fdb0), [`6215001`](https://github.com/graphql-hive/gateway/commit/6215001b1d650ad865331661532bcc4f7bad6b40), [`910ff77`](https://github.com/graphql-hive/gateway/commit/910ff777ce787297cece37ec66c3382bc292412b), [`ce99e43`](https://github.com/graphql-hive/gateway/commit/ce99e43b9fec43c665836bd3a282ce6d4302481d), [`a71236d`](https://github.com/graphql-hive/gateway/commit/a71236d6ba356741bc85fe27757bea45576dcf1a), [`ffa3753`](https://github.com/graphql-hive/gateway/commit/ffa3753ccb9045c5b2d62af05edc7f1d78336cb3), [`2fa0c8f`](https://github.com/graphql-hive/gateway/commit/2fa0c8f1dd074c9da8e6ac4086eb3009be9fdf07)]:
  - @graphql-hive/gateway@1.16.0

## 1.0.18

### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@1.15.4

## 1.0.17

### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@1.15.3

## 1.0.16

### Patch Changes

- [#1258](https://github.com/graphql-hive/gateway/pull/1258) [`3d24beb`](https://github.com/graphql-hive/gateway/commit/3d24beb7b15fd8109f86bbb3dfd514f6b8202741) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`@graphql-mesh/types@^0.104.5` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.5) (from `^0.104.0`, in `dependencies`)

- Updated dependencies [[`29f537f`](https://github.com/graphql-hive/gateway/commit/29f537f7dfcf17f3911efd5845d7af1e532d2e85), [`3d24beb`](https://github.com/graphql-hive/gateway/commit/3d24beb7b15fd8109f86bbb3dfd514f6b8202741), [`29f537f`](https://github.com/graphql-hive/gateway/commit/29f537f7dfcf17f3911efd5845d7af1e532d2e85)]:
  - @graphql-hive/gateway@1.15.2

## 1.0.15

### Patch Changes

- Updated dependencies [[`33b7f35`](https://github.com/graphql-hive/gateway/commit/33b7f355df25d03069ed3836336c71334c5ba20c)]:
  - @graphql-hive/gateway@1.15.1

## 1.0.14

### Patch Changes

- Updated dependencies [[`fb74009`](https://github.com/graphql-hive/gateway/commit/fb740098652dba2e9107981d1f4e362143478451), [`a5d18da`](https://github.com/graphql-hive/gateway/commit/a5d18da95716c8e5ed231244c7dcae4f11843c08), [`3be8206`](https://github.com/graphql-hive/gateway/commit/3be82065790f1cb24cbe0655d7e8b90207fff52e), [`dacad53`](https://github.com/graphql-hive/gateway/commit/dacad5390e4ab54a74bb7ee0d86ebc5a014c55a8), [`f3615ca`](https://github.com/graphql-hive/gateway/commit/f3615cab4e8b596e5ba21b03fddb66e9a3090e31), [`dacad53`](https://github.com/graphql-hive/gateway/commit/dacad5390e4ab54a74bb7ee0d86ebc5a014c55a8), [`d8892f2`](https://github.com/graphql-hive/gateway/commit/d8892f2713388fcea37dfa74a8ae42294f07d362)]:
  - @graphql-hive/gateway@1.15.0

## 1.0.13

### Patch Changes

- Updated dependencies [[`88c9369`](https://github.com/graphql-hive/gateway/commit/88c9369abfdcb8e5ed8331c12a42a90e3b6b211b)]:
  - @graphql-hive/gateway@1.14.2

## 1.0.12

### Patch Changes

- Updated dependencies [[`305dbc4`](https://github.com/graphql-hive/gateway/commit/305dbc4ce08f53508f400e8e2610cb32e68002bc), [`305dbc4`](https://github.com/graphql-hive/gateway/commit/305dbc4ce08f53508f400e8e2610cb32e68002bc)]:
  - @graphql-hive/gateway@1.14.1

## 1.0.11

### Patch Changes

- Updated dependencies [[`20e120b`](https://github.com/graphql-hive/gateway/commit/20e120b2e3269907187ec0626c7651bc248efc53), [`695251a`](https://github.com/graphql-hive/gateway/commit/695251a5e2eb565e325b48c8d79761149c5aa3b0), [`695251a`](https://github.com/graphql-hive/gateway/commit/695251a5e2eb565e325b48c8d79761149c5aa3b0)]:
  - @graphql-hive/gateway@1.14.0

## 1.0.10

### Patch Changes

- Updated dependencies [[`9a120c8`](https://github.com/graphql-hive/gateway/commit/9a120c85ac67654f63e374cf420ac4b73da21228), [`da47a0e`](https://github.com/graphql-hive/gateway/commit/da47a0effcc0e3c2b934bc97ab10e6e86ef8cd93), [`da47a0e`](https://github.com/graphql-hive/gateway/commit/da47a0effcc0e3c2b934bc97ab10e6e86ef8cd93)]:
  - @graphql-hive/gateway@1.13.6

## 1.0.9

### Patch Changes

- Updated dependencies [[`c53e40e`](https://github.com/graphql-hive/gateway/commit/c53e40eabb7b6ca16efa02aa05892fd6b72ab230), [`7d771d8`](https://github.com/graphql-hive/gateway/commit/7d771d89ff6d731b1025acfc5eb197541a6d5d35), [`c7ea2c5`](https://github.com/graphql-hive/gateway/commit/c7ea2c5ae71b6b338ef22edd927a3fc93803965f)]:
  - @graphql-hive/gateway@1.13.5

## 1.0.8

### Patch Changes

- Updated dependencies [[`a374bfc`](https://github.com/graphql-hive/gateway/commit/a374bfcf4309f5953b8c8304fba8e079b6f6b6dc)]:
  - @graphql-hive/gateway@1.13.4

## 1.0.7

### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway@1.13.3

## 1.0.6

### Patch Changes

- [#532](https://github.com/graphql-hive/gateway/pull/532) [`4e33933`](https://github.com/graphql-hive/gateway/commit/4e339333945f4c4547d9ae719e67b4671fe89f04) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - dependencies updates:
  - Updated dependency [`@whatwg-node/promise-helpers@^1.3.0` ↗︎](https://www.npmjs.com/package/@whatwg-node/promise-helpers/v/1.3.0) (from `^1.2.5`, in `dependencies`)

- Updated dependencies [[`4e33933`](https://github.com/graphql-hive/gateway/commit/4e339333945f4c4547d9ae719e67b4671fe89f04)]:
  - @graphql-hive/gateway@1.13.2

## 1.0.5

### Patch Changes

- [#889](https://github.com/graphql-hive/gateway/pull/889) [`79dc3bb`](https://github.com/graphql-hive/gateway/commit/79dc3bb8c7cc26d46edb2e431a28369117abaf93) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Correct type definitions for builtin plugins and cache types

- [#889](https://github.com/graphql-hive/gateway/pull/889) [`79dc3bb`](https://github.com/graphql-hive/gateway/commit/79dc3bb8c7cc26d46edb2e431a28369117abaf93) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Initialise the gateway only once

  Nest can invoke `generateSchema` method before running `start`. If that is the case, the existing Hive Gateway instance should be used in `start`.

- [#889](https://github.com/graphql-hive/gateway/pull/889) [`79dc3bb`](https://github.com/graphql-hive/gateway/commit/79dc3bb8c7cc26d46edb2e431a28369117abaf93) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Use prepared cache instance

- Updated dependencies [[`2e83074`](https://github.com/graphql-hive/gateway/commit/2e830742df0d8dd16826e440e41f8f75fce81513)]:
  - @graphql-hive/gateway@1.13.1

## 1.0.4

### Patch Changes

- [#862](https://github.com/graphql-hive/gateway/pull/862) [`278618a`](https://github.com/graphql-hive/gateway/commit/278618a1383a01016041ce0a40adec8803c62448) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  - Updated dependency [`@whatwg-node/promise-helpers@^1.2.5` ↗︎](https://www.npmjs.com/package/@whatwg-node/promise-helpers/v/1.2.5) (from `^1.0.0`, in `dependencies`)

- Updated dependencies [[`d8a7e9e`](https://github.com/graphql-hive/gateway/commit/d8a7e9e4f0492268f07301a87f1e102400fae921), [`d8a7e9e`](https://github.com/graphql-hive/gateway/commit/d8a7e9e4f0492268f07301a87f1e102400fae921), [`dc8c4ce`](https://github.com/graphql-hive/gateway/commit/dc8c4ce642ecc8bb47d14002b196981f67c78c3c)]:
  - @graphql-hive/gateway@1.13.0

## 1.0.3

### Patch Changes

- Updated dependencies [[`6a8e0de`](https://github.com/graphql-hive/gateway/commit/6a8e0de49089179458a1c011de05ee30c5167fbb)]:
  - @graphql-hive/gateway@1.12.2

## 1.0.2

### Patch Changes

- [#844](https://github.com/graphql-hive/gateway/pull/844) [`40fe003`](https://github.com/graphql-hive/gateway/commit/40fe003b7f9b6f3871917ab6e395ecd112d967f1) Thanks [@enisdenjo](https://github.com/enisdenjo)! - The plugin system, i.e. envelop, prevents re-transforming already transformed schemas, no need to check again

- [#843](https://github.com/graphql-hive/gateway/pull/843) [`cef3e2f`](https://github.com/graphql-hive/gateway/commit/cef3e2f1e5a7daba5fa0153e1d5ea89a429e7a79) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Apply `transformSchema` and `sortSchema` options without custom `context`

- Updated dependencies [[`b19309b`](https://github.com/graphql-hive/gateway/commit/b19309b450482c203b1c71fb5762320c7e5fa739)]:
  - @graphql-hive/gateway@1.12.1

## 1.0.1

### Patch Changes

- Updated dependencies [[`17cfa19`](https://github.com/graphql-hive/gateway/commit/17cfa190bf7965681716e5e1ec601793a85935d8)]:
  - @graphql-hive/gateway@1.12.0

## 1.0.0

### Major Changes

- [#667](https://github.com/graphql-hive/gateway/pull/667) [`3cdd0aa`](https://github.com/graphql-hive/gateway/commit/3cdd0aa8fa98a436365c2f36ca80d49968a48a5e) Thanks [@ardatan](https://github.com/ardatan)! - Hive Gateway Driver for NestJS;

  [Learn more in the docs](https://the-guild.dev/graphql/hive/docs/gateway/deployment/node-frameworks/nestjs)

### Patch Changes

- [#775](https://github.com/graphql-hive/gateway/pull/775) [`33f7dfd`](https://github.com/graphql-hive/gateway/commit/33f7dfdb10eef2a1e7f6dffe0ce6e4bb3cc7c2c6) Thanks [@renovate](https://github.com/apps/renovate)! - dependencies updates:
  - Updated dependency [`@graphql-mesh/types@^0.104.0` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.0) (from `^0.103.18`, in `dependencies`)

- Updated dependencies [[`e393337`](https://github.com/graphql-hive/gateway/commit/e393337ecb40beffb79748b19b5aa8f2fd9197b7), [`3cdd0aa`](https://github.com/graphql-hive/gateway/commit/3cdd0aa8fa98a436365c2f36ca80d49968a48a5e), [`c47322a`](https://github.com/graphql-hive/gateway/commit/c47322a1a1385f24f7649f396fd2fbc632a9256c), [`c7a9849`](https://github.com/graphql-hive/gateway/commit/c7a98491e755cd234ba14033b39d5bc83ad0f945), [`09de0ba`](https://github.com/graphql-hive/gateway/commit/09de0bae281be40f8d8cc462d9c447d03141a5fa), [`33f7dfd`](https://github.com/graphql-hive/gateway/commit/33f7dfdb10eef2a1e7f6dffe0ce6e4bb3cc7c2c6), [`890f16a`](https://github.com/graphql-hive/gateway/commit/890f16afb352987f0565658f338022f9db3b4e3d), [`b145a27`](https://github.com/graphql-hive/gateway/commit/b145a27fc8671f33c36f9f6a3a437d80107631ee), [`bbc98c5`](https://github.com/graphql-hive/gateway/commit/bbc98c58277283f064ba826a3d844709f75ac451), [`ee00eaf`](https://github.com/graphql-hive/gateway/commit/ee00eaf8cd843dacba20b9235033b62f061195f7), [`09de0ba`](https://github.com/graphql-hive/gateway/commit/09de0bae281be40f8d8cc462d9c447d03141a5fa), [`ee00eaf`](https://github.com/graphql-hive/gateway/commit/ee00eaf8cd843dacba20b9235033b62f061195f7), [`3cdd0aa`](https://github.com/graphql-hive/gateway/commit/3cdd0aa8fa98a436365c2f36ca80d49968a48a5e), [`e0d5feb`](https://github.com/graphql-hive/gateway/commit/e0d5feb156f896be5c5235eb1ae22144cf67eff9)]:
  - @graphql-hive/gateway@1.11.0
