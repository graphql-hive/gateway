# @graphql-hive/plugin-opentelemetry

## 2.0.7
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
- Updated dependencies [[`c8c5814`](https://github.com/graphql-hive/gateway/commit/c8c58146d215f216f79ba6dc69a7fbb17c605a35), [`f920ffd`](https://github.com/graphql-hive/gateway/commit/f920ffdd430cb21e621a55756062ba344a8652ef), [`8115375`](https://github.com/graphql-hive/gateway/commit/811537519eb3e6980f9605a7eb693f2eeca12ad5), [`8115375`](https://github.com/graphql-hive/gateway/commit/811537519eb3e6980f9605a7eb693f2eeca12ad5)]:
  - @graphql-hive/gateway-runtime@3.3.0

## 2.0.6
### Patch Changes

- Updated dependencies [[`fda4c9d`](https://github.com/graphql-hive/gateway/commit/fda4c9d780672d604e50415464e4ddfbf28228c0)]:
  - @graphql-hive/gateway-runtime@3.2.0

## 2.0.5
### Patch Changes

- Updated dependencies [[`07f6901`](https://github.com/graphql-hive/gateway/commit/07f69016ea61897fbb6c7ceaf9503dd956998371)]:
  - @graphql-hive/gateway-runtime@3.1.2

## 2.0.4
### Patch Changes

- Updated dependencies [[`0152308`](https://github.com/graphql-hive/gateway/commit/015230816bac11f0f227136fb0686779163294e1)]:
  - @graphql-hive/gateway-runtime@3.1.1

## 2.0.3
### Patch Changes



- [#2823](https://github.com/graphql-hive/gateway/pull/2823) [`0b24099`](https://github.com/graphql-hive/gateway/commit/0b24099aa7fb645c944368741f78979cf0a158d8) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Upgrade the Mesh and GraphQL Tools dependencies from [Mesh release #10111](https://github.com/ardatan/graphql-mesh/pull/10111), including `@graphql-tools/executor-common@^2.1.0` and `@graphql-tools/executor-http@^4.1.0`. The gateway does not opt in to raw HTTP responses.
- Updated dependencies [[`0b24099`](https://github.com/graphql-hive/gateway/commit/0b24099aa7fb645c944368741f78979cf0a158d8), [`8df54d4`](https://github.com/graphql-hive/gateway/commit/8df54d4b7249b198c4e5d5fb068c69c96153cea2), [`fbb314a`](https://github.com/graphql-hive/gateway/commit/fbb314a7a8de3c968241e1d2a357a153f2ef962f)]:
  - @graphql-hive/gateway-runtime@3.1.0

## 2.0.2
### Patch Changes

- Updated dependencies [[`dfcb38d`](https://github.com/graphql-hive/gateway/commit/dfcb38df99f13ad5d10c4d2e44a3a3f09c907bbb), [`8dfe410`](https://github.com/graphql-hive/gateway/commit/8dfe410f6afd82d3cfda077de4a4735dec33cde5), [`55a9a00`](https://github.com/graphql-hive/gateway/commit/55a9a001448cdea5ee3c0da90a5495d6e4fa8175), [`edbbf24`](https://github.com/graphql-hive/gateway/commit/edbbf24196b0a2619d57e9e039ae4b95bbed7a1a)]:
  - @graphql-hive/gateway-runtime@3.0.2

## 2.0.1
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@3.0.1

## 2.0.0
### Major Changes



- [#2670](https://github.com/graphql-hive/gateway/pull/2670) [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Drop GraphQL v15 (and older) support. Only GraphQL v16 and v17 are supported now.
  
  Upgrade to `graphql@^16` or `graphql@^17`. Hive Gateway packages require `graphql@^16.9.0` or later.
  
  `@graphql-tools/stitch` no longer reads legacy `#` comment descriptions (`commentDescriptions`, removed in GraphQL v16) from type definitions; use string descriptions (`"""..."""`) instead.


- [#2765](https://github.com/graphql-hive/gateway/pull/2765) [`84aec50`](https://github.com/graphql-hive/gateway/commit/84aec505a6623155781b91b764d39abeea301434) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Upgrade to OpenTelemetry JS SDK 3
  
  The OpenTelemetry plugin and Hive Gateway use OpenTelemetry JS SDK 3: the stable packages like `@opentelemetry/core`, `@opentelemetry/resources`, `@opentelemetry/sdk-trace` and `@opentelemetry/sdk-logs` at 3.x, the experimental packages like `@opentelemetry/sdk-node` and the OTLP exporters at 0.301.x, and `@opentelemetry/api` 1.10. SDK 2.x packages can't be used together with `@opentelemetry/api` 1.10, so custom code using OpenTelemetry packages has to upgrade to SDK 3 too. The [OpenTelemetry JS 3.x migration guide](https://github.com/open-telemetry/opentelemetry-js/blob/main/doc/3.x/migration-guide.md) describes all changes, the ones affecting the gateway are listed below.
  
  ## `@opentelemetry/sdk-trace` replaces `@opentelemetry/sdk-trace-base`
  
  OpenTelemetry removed `@opentelemetry/sdk-trace-base` and `@opentelemetry/sdk-trace-node` in favour of `@opentelemetry/sdk-trace`. The Hive Gateway package depends on `@opentelemetry/sdk-trace` instead of `@opentelemetry/sdk-trace-base`, and the Docker images and the binary bundle it instead. Import the samplers, processors and exporters from `@opentelemetry/sdk-trace`. `BasicTracerProvider` is called `TracerProvider`, and the span processors take the exporter as an option:
  
  ```ts
  import { openTelemetrySetup } from '@graphql-hive/gateway/opentelemetry/setup';
  import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
  import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
  import { SimpleSpanProcessor } from '@opentelemetry/sdk-trace';
  
  openTelemetrySetup({
    contextManager: new AsyncLocalStorageContextManager(),
    traces: {
      processors: [
        // instead of new SimpleSpanProcessor(new OTLPTraceExporter())
        new SimpleSpanProcessor({ exporter: new OTLPTraceExporter() }),
      ],
    },
  });
  ```
  
  The batching options of `openTelemetrySetup` and `hiveTracingSetup` (`BufferConfig`) are exported from `@graphql-hive/plugin-opentelemetry/setup` and `@graphql-hive/gateway/opentelemetry/setup`.
  
  ## Environment variables for batching and limits
  
  `openTelemetrySetup`, `hiveTracingSetup` and the `--opentelemetry` CLI option don't read the `OTEL_BSP_*` environment variables (`OTEL_BSP_SCHEDULE_DELAY`, `OTEL_BSP_EXPORT_TIMEOUT`, `OTEL_BSP_MAX_QUEUE_SIZE` and `OTEL_BSP_MAX_EXPORT_BATCH_SIZE`) and the attribute, span, event and link limit environment variables (like `OTEL_ATTRIBUTE_COUNT_LIMIT` or `OTEL_SPAN_ATTRIBUTE_VALUE_LENGTH_LIMIT`), because the trace SDK doesn't read environment variables anymore. Configure batching with the `traces.batching` option and limits with the `traces.spanLimits` option, or set up the SDK with `NodeSDK` from `@opentelemetry/sdk-node`, which still reads the OpenTelemetry environment variables.
  
  ## `generalLimits` option removed
  
  The tracer provider of SDK 3 doesn't accept general limits. The `generalLimits` option of `openTelemetrySetup` is removed, set `attributeCountLimit` and `attributeValueLengthLimit` in `traces.spanLimits` instead.
  
  ```ts
  openTelemetrySetup({
    contextManager: new AsyncLocalStorageContextManager(),
    traces: {
      exporter: new OTLPTraceExporter(),
      // instead of generalLimits: { attributeCountLimit: 64 }
      spanLimits: { attributeCountLimit: 64 },
    },
  });
  ```
  
  ## Logs API is part of `@opentelemetry/api`
  
  OpenTelemetry moved the Logs API into `@opentelemetry/api` and removed `@opentelemetry/api-logs`. The Hive Gateway package doesn't depend on `@opentelemetry/api-logs`, and the Docker images and the binary don't bundle it. Import `logs`, `SeverityNumber` and the `Logger` types from `@opentelemetry/api`, or from `@graphql-hive/gateway/opentelemetry/api` which re-exports it.
  
  ```ts
  // instead of import { logs, SeverityNumber } from '@opentelemetry/api-logs';
  import { logs, SeverityNumber } from '@opentelemetry/api';
  ```
  
  ## `@opentelemetry/sdk-node` in the Docker images and the binary
  
  The bundled `@opentelemetry/sdk-node` exports `NodeSDK`, `startNodeSdk` and the configuration types. It has no default export and no namespace re-exports anymore (`api`, `contextBase`, `core`, `logs`, `metrics`, `node`, `resources` and `tracing`). Import from the packages directly, they're bundled too:
  
  ```ts
  // instead of import { NodeSDK, resources, tracing } from '@opentelemetry/sdk-node';
  import { resourceFromAttributes } from '@opentelemetry/resources';
  import { NodeSDK } from '@opentelemetry/sdk-node';
  import { BatchSpanProcessor } from '@opentelemetry/sdk-trace';
  ```
  
  ## `AsyncHooksContextManager` removed
  
  The bundled `@opentelemetry/context-async-hooks` exports only `AsyncLocalStorageContextManager`, OpenTelemetry removed `AsyncHooksContextManager`.
  
  ## Deep imports
  
  OpenTelemetry packages declare their entry points with `exports`, so imports of files inside a package, like `@opentelemetry/core/build/src/...`, don't resolve anymore. Import from the package name instead.


- [#2670](https://github.com/graphql-hive/gateway/pull/2670) [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Drop Node.js 20 support. The minimum supported Node.js version is now 22.15.0.
  
  Upgrade to Node.js 22.15.0 or later.

### Patch Changes

- Updated dependencies [[`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`4eb4a6c`](https://github.com/graphql-hive/gateway/commit/4eb4a6c89176a04a38ced9cd99608e6c639fd5ee), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`abde25d`](https://github.com/graphql-hive/gateway/commit/abde25d02f1cf0494210121b0aa6426513ac90e3), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2), [`5144835`](https://github.com/graphql-hive/gateway/commit/51448354ac5c0a3369b051a6fc0708a2461cd212), [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2)]:
  - @graphql-hive/gateway-runtime@3.0.0
  - @graphql-mesh/transport-common@2.0.0
  - @graphql-hive/logger@2.0.0

## 1.5.15
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.14.4

## 1.5.14
### Patch Changes

- Updated dependencies [[`5cb2482`](https://github.com/graphql-hive/gateway/commit/5cb2482881397af69c81111f04797ff8adbc12c8)]:
  - @graphql-hive/gateway-runtime@2.14.3

## 1.5.13
### Patch Changes

- Updated dependencies [[`ad89e84`](https://github.com/graphql-hive/gateway/commit/ad89e8443b1839e79fa6c34a0347a2f3c67d3ec2)]:
  - @graphql-hive/gateway-runtime@2.14.2

## 1.5.12
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.14.1

## 1.5.11
### Patch Changes

- Updated dependencies [[`c3d7794`](https://github.com/graphql-hive/gateway/commit/c3d77944aea67b53a18cd3688dc3a5dd6aae75be), [`c3d7794`](https://github.com/graphql-hive/gateway/commit/c3d77944aea67b53a18cd3688dc3a5dd6aae75be), [`5267e90`](https://github.com/graphql-hive/gateway/commit/5267e90a49891730ffb29ab599badd11dc01ce4f), [`5267e90`](https://github.com/graphql-hive/gateway/commit/5267e90a49891730ffb29ab599badd11dc01ce4f)]:
  - @graphql-hive/gateway-runtime@2.14.0
  - @graphql-hive/logger@1.2.0
  - @graphql-mesh/transport-common@1.1.3

## 1.5.10
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.13.5

## 1.5.9
### Patch Changes



- [`e288224`](https://github.com/graphql-hive/gateway/commit/e28822460e2189e3b1e112bf2ad9072d68c01f90) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^12.1.0` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/12.1.0) (from `^12.0.1`, in `dependencies`)
- Updated dependencies [[`e288224`](https://github.com/graphql-hive/gateway/commit/e28822460e2189e3b1e112bf2ad9072d68c01f90)]:
  - @graphql-hive/gateway-runtime@2.13.4
  - @graphql-mesh/transport-common@1.1.2

## 1.5.8
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.13.3

## 1.5.7
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.13.2

## 1.5.6
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.13.1

## 1.5.5
### Patch Changes

- Updated dependencies [[`127576a`](https://github.com/graphql-hive/gateway/commit/127576a9e823cd2425c69432166a175464882b7f), [`befdb8e`](https://github.com/graphql-hive/gateway/commit/befdb8e3e352650c9f6c4e5fbeadfcf3615ee6ae), [`127576a`](https://github.com/graphql-hive/gateway/commit/127576a9e823cd2425c69432166a175464882b7f)]:
  - @graphql-hive/gateway-runtime@2.13.0
  - @graphql-mesh/transport-common@1.1.1

## 1.5.4
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.12.2

## 1.5.3
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.12.1

## 1.5.2
### Patch Changes

- Updated dependencies [[`f549a09`](https://github.com/graphql-hive/gateway/commit/f549a099824d1eb37a7a77f321db766e16b2f0fd), [`f549a09`](https://github.com/graphql-hive/gateway/commit/f549a099824d1eb37a7a77f321db766e16b2f0fd)]:
  - @graphql-hive/gateway-runtime@2.12.0

## 1.5.1
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.11.1

## 1.5.0
### Minor Changes



- [#2604](https://github.com/graphql-hive/gateway/pull/2604) [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Support GraphQL 16 with @graphql-tools/utils v12
  
  Preserves GraphQL 16 compatibility while upgrading to `@graphql-tools/utils` v12, `@graphql-tools/executor` v2, and the compatible `@graphql-tools/schema` and `@graphql-tools/merge` releases. Consumers now receive consistent resolver and execution request types without conflicts between different GraphQL Tools versions.
  
  Stitched and delegated operations handle the new executor variable result shape correctly, including variables used by directives. Resolver execution also supports the executor's cancellation and asynchronous work helpers while remaining compatible with the GraphQL 16 `GraphQLResolveInfo` API.

### Patch Changes



- [#2604](https://github.com/graphql-hive/gateway/pull/2604) [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^12.0.1` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/12.0.1) (from `^11.0.0`, in `dependencies`)
- Updated dependencies [[`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830), [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830), [`ee4cc07`](https://github.com/graphql-hive/gateway/commit/ee4cc07097926293a8628c075a264e272cad8830)]:
  - @graphql-hive/gateway-runtime@2.11.0
  - @graphql-mesh/transport-common@1.1.0

## 1.4.47
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.11

## 1.4.46
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.10

## 1.4.45
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.9

## 1.4.44
### Patch Changes



- [#2549](https://github.com/graphql-hive/gateway/pull/2549) [`091fcd2`](https://github.com/graphql-hive/gateway/commit/091fcd282af0842d24cdb994c8e0a0d635e8c1e2) Thanks [@dotansimha](https://github.com/dotansimha)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/cross-helpers@^0.4.16` ↗︎](https://www.npmjs.com/package/@graphql-mesh/cross-helpers/v/0.4.16) (from `^0.4.13`, in `dependencies`)
  - Updated dependency [`@graphql-mesh/types@^0.107.1` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.107.1) (from `^0.105.0`, in `dependencies`)
  - Updated dependency [`@graphql-mesh/utils@^0.107.1` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.107.1) (from `^0.104.38`, in `dependencies`)
  - Updated dependency [`@opentelemetry/api-logs@^0.221.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.221.0) (from `^0.219.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.79.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.79.0) (from `^0.77.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/context-async-hooks@^2.10.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/context-async-hooks/v/2.10.0) (from `^2.8.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/core@^2.10.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/core/v/2.10.0) (from `^2.8.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.221.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.221.0) (from `^0.219.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.221.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.221.0) (from `^0.219.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.221.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.221.0) (from `^0.219.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/resources@^2.10.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/resources/v/2.10.0) (from `^2.8.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.221.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.221.0) (from `^0.219.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.221.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.221.0) (from `^0.219.0`, in `dependencies`)
- Updated dependencies [[`091fcd2`](https://github.com/graphql-hive/gateway/commit/091fcd282af0842d24cdb994c8e0a0d635e8c1e2), [`091fcd2`](https://github.com/graphql-hive/gateway/commit/091fcd282af0842d24cdb994c8e0a0d635e8c1e2)]:
  - @graphql-hive/gateway-runtime@2.10.8
  - @graphql-mesh/transport-common@1.0.21

## 1.4.43
### Patch Changes



- [#2523](https://github.com/graphql-hive/gateway/pull/2523) [`90c41c8`](https://github.com/graphql-hive/gateway/commit/90c41c8cc3c65af3184d9dc1f1a194edba141a79) Thanks [@jdolle](https://github.com/jdolle)! - Upgrade `@graphql-hive/core` to 0.22.1.
  
  This version improves error handling inside the usage collector to prevent unhandled exceptions from being raised that can kill the application.
- Updated dependencies [[`90c41c8`](https://github.com/graphql-hive/gateway/commit/90c41c8cc3c65af3184d9dc1f1a194edba141a79)]:
  - @graphql-hive/gateway-runtime@2.10.7

## 1.4.42
### Patch Changes



- [#2328](https://github.com/graphql-hive/gateway/pull/2328) [`530eca8`](https://github.com/graphql-hive/gateway/commit/530eca85a7745d53145ced209b6b2ce4b3798e1c) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.105.0` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.105.0) (from `^0.104.27`, in `dependencies`)
- Updated dependencies [[`530eca8`](https://github.com/graphql-hive/gateway/commit/530eca85a7745d53145ced209b6b2ce4b3798e1c), [`530eca8`](https://github.com/graphql-hive/gateway/commit/530eca85a7745d53145ced209b6b2ce4b3798e1c)]:
  - @graphql-hive/gateway-runtime@2.10.6
  - @graphql-mesh/transport-common@1.0.20

## 1.4.41
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.5

## 1.4.40
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.4

## 1.4.39
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.3
  - @graphql-mesh/transport-common@1.0.19

## 1.4.38
### Patch Changes



- [#2473](https://github.com/graphql-hive/gateway/pull/2473) [`6f2c3b6`](https://github.com/graphql-hive/gateway/commit/6f2c3b64b05f6ba17928fd098915c2167f3daedc) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/utils@^0.104.38` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.104.38) (from `^0.104.36`, in `dependencies`)
- Updated dependencies [[`6f2c3b6`](https://github.com/graphql-hive/gateway/commit/6f2c3b64b05f6ba17928fd098915c2167f3daedc)]:
  - @graphql-hive/gateway-runtime@2.10.2
  - @graphql-mesh/transport-common@1.0.18

## 1.4.37
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.10.1

## 1.4.36
### Patch Changes

- Updated dependencies [[`65ecf28`](https://github.com/graphql-hive/gateway/commit/65ecf2829c379e1d3758b6ee61e83728ba9dd99f)]:
  - @graphql-hive/gateway-runtime@2.10.0

## 1.4.35
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.9.10

## 1.4.34
### Patch Changes



- [#2457](https://github.com/graphql-hive/gateway/pull/2457) [`2337cb9`](https://github.com/graphql-hive/gateway/commit/2337cb917efd72626c319d952f7713bf3da676d6) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api@^1.9.1` ↗︎](https://www.npmjs.com/package/@opentelemetry/api/v/1.9.1) (from `^1.9.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/context-async-hooks@^2.8.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/context-async-hooks/v/2.8.0) (from `^2.2.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/core@^2.8.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/core/v/2.8.0) (from `^2.2.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/resources@^2.8.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/resources/v/2.8.0) (from `^2.2.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-trace-base@^2.8.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-trace-base/v/2.8.0) (from `^2.2.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/semantic-conventions@^1.41.1` ↗︎](https://www.npmjs.com/package/@opentelemetry/semantic-conventions/v/1.41.1) (from `^1.38.0`, in `dependencies`)
- Updated dependencies [[`2337cb9`](https://github.com/graphql-hive/gateway/commit/2337cb917efd72626c319d952f7713bf3da676d6), [`2337cb9`](https://github.com/graphql-hive/gateway/commit/2337cb917efd72626c319d952f7713bf3da676d6), [`2337cb9`](https://github.com/graphql-hive/gateway/commit/2337cb917efd72626c319d952f7713bf3da676d6)]:
  - @graphql-hive/gateway-runtime@2.9.9
  - @graphql-hive/logger@1.1.1
  - @graphql-mesh/transport-common@1.0.17

## 1.4.33
### Patch Changes



- [#2460](https://github.com/graphql-hive/gateway/pull/2460) [`71ac628`](https://github.com/graphql-hive/gateway/commit/71ac628faedacbe1f3254d7085af02929d04e3f0) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api@^1.9.1` ↗︎](https://www.npmjs.com/package/@opentelemetry/api/v/1.9.1) (from `^1.9.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/context-async-hooks@^2.8.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/context-async-hooks/v/2.8.0) (from `^2.2.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/core@^2.8.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/core/v/2.8.0) (from `^2.2.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/resources@^2.8.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/resources/v/2.8.0) (from `^2.2.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-trace-base@^2.8.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-trace-base/v/2.8.0) (from `^2.2.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/semantic-conventions@^1.41.1` ↗︎](https://www.npmjs.com/package/@opentelemetry/semantic-conventions/v/1.41.1) (from `^1.38.0`, in `dependencies`)
- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.9.8

## 1.4.32
### Patch Changes



- [#2442](https://github.com/graphql-hive/gateway/pull/2442) [`bff3ce4`](https://github.com/graphql-hive/gateway/commit/bff3ce44180bbc232dae0387e705f196a0838875) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.219.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.219.0) (from `^0.218.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.77.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.77.0) (from `^0.76.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.219.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.219.0) (from `^0.218.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.219.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.219.0) (from `^0.218.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.219.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.219.0) (from `^0.218.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.219.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.219.0) (from `^0.218.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.219.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.219.0) (from `^0.218.0`, in `dependencies`)

## 1.4.31
### Patch Changes



- [#2389](https://github.com/graphql-hive/gateway/pull/2389) [`8f00140`](https://github.com/graphql-hive/gateway/commit/8f00140d2f4f2bbf5ff0ba7da31267294906c7cc) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Attach `hive.request.id` to the root HTTP span at all times

## 1.4.30
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.9.7

## 1.4.29
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.9.6

## 1.4.28
### Patch Changes

- Updated dependencies [[`952f37f`](https://github.com/graphql-hive/gateway/commit/952f37f76bb4c48c135a3ea38e1c9555278b59fa), [`952f37f`](https://github.com/graphql-hive/gateway/commit/952f37f76bb4c48c135a3ea38e1c9555278b59fa)]:
  - @graphql-hive/gateway-runtime@2.9.5

## 1.4.27
### Patch Changes



- [#2368](https://github.com/graphql-hive/gateway/pull/2368) [`3c06982`](https://github.com/graphql-hive/gateway/commit/3c069825e3b4a9ceda4b9a059d8466eea7570ee0) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.218.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.218.0) (from `^0.217.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.76.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.76.0) (from `^0.75.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.218.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.218.0) (from `^0.217.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.218.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.218.0) (from `^0.217.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.218.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.218.0) (from `^0.217.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.218.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.218.0) (from `^0.217.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.218.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.218.0) (from `^0.217.0`, in `dependencies`)
- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.9.4

## 1.4.26
### Patch Changes



- [#2343](https://github.com/graphql-hive/gateway/pull/2343) [`161f2a2`](https://github.com/graphql-hive/gateway/commit/161f2a224e55982f97f2ae0ef906f0b85c611a8e) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.75.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.75.0) (from `^0.74.0`, in `dependencies`)
- Updated dependencies [[`2ccae41`](https://github.com/graphql-hive/gateway/commit/2ccae416160689bbdb2db06d1930d5e4e6c1ecac)]:
  - @graphql-hive/gateway-runtime@2.9.3

## 1.4.25
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.9.2

## 1.4.24
### Patch Changes



- [#2325](https://github.com/graphql-hive/gateway/pull/2325) [`c9231af`](https://github.com/graphql-hive/gateway/commit/c9231afdcc8c84dd3cddfe8bfe109900d06c1bcc) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.217.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.217.0) (from `^0.216.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.217.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.217.0) (from `^0.216.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.217.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.217.0) (from `^0.216.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.217.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.217.0) (from `^0.216.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.217.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.217.0) (from `^0.216.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.217.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.217.0) (from `^0.216.0`, in `dependencies`)
- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.9.1

## 1.4.23
### Patch Changes



- [#2300](https://github.com/graphql-hive/gateway/pull/2300) [`c465844`](https://github.com/graphql-hive/gateway/commit/c4658441933e7ec2e81d6fa3dfbf97615618d604) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.216.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.216.0) (from `^0.215.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.74.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.74.0) (from `^0.73.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.216.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.216.0) (from `^0.215.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.216.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.216.0) (from `^0.215.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.216.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.216.0) (from `^0.215.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.216.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.216.0) (from `^0.215.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.216.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.216.0) (from `^0.215.0`, in `dependencies`)
- Updated dependencies [[`0625f67`](https://github.com/graphql-hive/gateway/commit/0625f67b021ce7edf912cad02f40fa276cd5ffb2)]:
  - @graphql-hive/gateway-runtime@2.9.0

## 1.4.22
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.8.11

## 1.4.21
### Patch Changes



- [#2285](https://github.com/graphql-hive/gateway/pull/2285) [`e5bf019`](https://github.com/graphql-hive/gateway/commit/e5bf01939712eae423f94642469cebb0b69ac4eb) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/utils@^0.104.36` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.104.36) (from `^0.104.35`, in `dependencies`)
- Updated dependencies [[`e5bf019`](https://github.com/graphql-hive/gateway/commit/e5bf01939712eae423f94642469cebb0b69ac4eb), [`e5bf019`](https://github.com/graphql-hive/gateway/commit/e5bf01939712eae423f94642469cebb0b69ac4eb)]:
  - @graphql-hive/gateway-runtime@2.8.10

## 1.4.20
### Patch Changes



- [#2264](https://github.com/graphql-hive/gateway/pull/2264) [`d844b9e`](https://github.com/graphql-hive/gateway/commit/d844b9e60ecc7eb4a9acc8827367e7e35d4b5a7b) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.215.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.215.0) (from `^0.214.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.215.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.215.0) (from `^0.214.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.215.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.215.0) (from `^0.214.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.215.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.215.0) (from `^0.214.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.215.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.215.0) (from `^0.214.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.215.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.215.0) (from `^0.214.0`, in `dependencies`)


- [#2270](https://github.com/graphql-hive/gateway/pull/2270) [`6be0696`](https://github.com/graphql-hive/gateway/commit/6be0696b5084e20cb7621ce4cd9474eff60f76d8) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.73.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.73.0) (from `^0.72.0`, in `dependencies`)
- Updated dependencies [[`9177415`](https://github.com/graphql-hive/gateway/commit/9177415b347d055450f4fdc7acae6b32f7c71539), [`8650db2`](https://github.com/graphql-hive/gateway/commit/8650db2fa1dd849af9afa96921075d5c880b90be)]:
  - @graphql-hive/gateway-runtime@2.8.9

## 1.4.19
### Patch Changes



- [#2249](https://github.com/graphql-hive/gateway/pull/2249) [`6ac955d`](https://github.com/graphql-hive/gateway/commit/6ac955d2910fba67f5177681262dcd9b7ef3f079) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/cross-helpers@^0.4.13` ↗︎](https://www.npmjs.com/package/@graphql-mesh/cross-helpers/v/0.4.13) (from `^0.4.10`, in `dependencies`)
  - Updated dependency [`@graphql-mesh/types@^0.104.27` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.27) (from `^0.104.16`, in `dependencies`)
  - Updated dependency [`@graphql-mesh/utils@^0.104.35` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.104.35) (from `^0.104.16`, in `dependencies`)
- Updated dependencies [[`6ac955d`](https://github.com/graphql-hive/gateway/commit/6ac955d2910fba67f5177681262dcd9b7ef3f079), [`6ac955d`](https://github.com/graphql-hive/gateway/commit/6ac955d2910fba67f5177681262dcd9b7ef3f079)]:
  - @graphql-hive/gateway-runtime@2.8.8
  - @graphql-mesh/transport-common@1.0.16

## 1.4.18
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.8.7

## 1.4.17
### Patch Changes

- Updated dependencies [[`994a292`](https://github.com/graphql-hive/gateway/commit/994a2927aa16d16c96d1e0ebd0c4c9884a331662), [`66e83ed`](https://github.com/graphql-hive/gateway/commit/66e83edc2beccbdacecc53e50fad8017c3651495)]:
  - @graphql-hive/gateway-runtime@2.8.6

## 1.4.16
### Patch Changes

- Updated dependencies [[`95ea66e`](https://github.com/graphql-hive/gateway/commit/95ea66e020d7b3d487e991468406964303e98e86)]:
  - @graphql-hive/gateway-runtime@2.8.5

## 1.4.15
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.8.4

## 1.4.14
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.8.3

## 1.4.13
### Patch Changes

- Updated dependencies [[`9b1ef30`](https://github.com/graphql-hive/gateway/commit/9b1ef30e914bc9a449977cf9be295a68df8a9d49)]:
  - @graphql-hive/gateway-runtime@2.8.2

## 1.4.12
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.8.1

## 1.4.11
### Patch Changes

- Updated dependencies [[`323626f`](https://github.com/graphql-hive/gateway/commit/323626ff877f50e509e45cc56ce82602d5118a1d), [`04caeff`](https://github.com/graphql-hive/gateway/commit/04caeff1d6a6df68720d4ab0b87d20a486ed115a)]:
  - @graphql-hive/gateway-runtime@2.8.0

## 1.4.10
### Patch Changes



- [#2173](https://github.com/graphql-hive/gateway/pull/2173) [`21c44cb`](https://github.com/graphql-hive/gateway/commit/21c44cb15c6b90960b5ccc48920c561e276f1e86) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.214.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.214.0) (from `^0.213.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.72.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.72.0) (from `^0.71.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.214.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.214.0) (from `^0.213.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.214.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.214.0) (from `^0.213.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.214.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.214.0) (from `^0.213.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.214.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.214.0) (from `^0.213.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.214.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.214.0) (from `^0.213.0`, in `dependencies`)
- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.7.11

## 1.4.9
### Patch Changes

- Updated dependencies [[`f35b57a`](https://github.com/graphql-hive/gateway/commit/f35b57ab3d03053ed52d5d57f86e42f54d8ff613)]:
  - @graphql-hive/gateway-runtime@2.7.10

## 1.4.8
### Patch Changes

- Updated dependencies [[`6e15d41`](https://github.com/graphql-hive/gateway/commit/6e15d4107159c931aa65f075278104832f3f64a8)]:
  - @graphql-hive/gateway-runtime@2.7.9

## 1.4.7
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.7.8

## 1.4.6
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.7.7

## 1.4.5
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.7.6

## 1.4.4
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.7.5

## 1.4.3
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.7.4

## 1.4.2
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.7.3

## 1.4.1
### Patch Changes



- [#2056](https://github.com/graphql-hive/gateway/pull/2056) [`bd5e436`](https://github.com/graphql-hive/gateway/commit/bd5e436ec951cb572eadaaf2f5831480201c18b0) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/core@^0.21.0` ↗︎](https://www.npmjs.com/package/@graphql-hive/core/v/0.21.0) (from `^0.20.0`, in `dependencies`)


- [#2058](https://github.com/graphql-hive/gateway/pull/2058) [`02a3ec9`](https://github.com/graphql-hive/gateway/commit/02a3ec9b59287a546d2743e0af63e36feca64ec8) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.71.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.71.0) (from `^0.70.0`, in `dependencies`)
- Updated dependencies [[`bd5e436`](https://github.com/graphql-hive/gateway/commit/bd5e436ec951cb572eadaaf2f5831480201c18b0)]:
  - @graphql-hive/gateway-runtime@2.7.2

## 1.4.0
### Minor Changes



- [#2007](https://github.com/graphql-hive/gateway/pull/2007) [`2837a9e`](https://github.com/graphql-hive/gateway/commit/2837a9e570dc6cdeb1b97af33774cf9b1893fee0) Thanks [@ardatan](https://github.com/ardatan)! - Circuit Breaker support in Hive Tracing


### Patch Changes



- [#2049](https://github.com/graphql-hive/gateway/pull/2049) [`3aa5385`](https://github.com/graphql-hive/gateway/commit/3aa53851349cfa50622d1f717b96ec2c6005eb41) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.213.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.213.0) (from `^0.212.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.213.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.213.0) (from `^0.212.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.213.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.213.0) (from `^0.212.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.213.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.213.0) (from `^0.212.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.213.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.213.0) (from `^0.212.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.213.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.213.0) (from `^0.212.0`, in `dependencies`)


- [#2007](https://github.com/graphql-hive/gateway/pull/2007) [`2837a9e`](https://github.com/graphql-hive/gateway/commit/2837a9e570dc6cdeb1b97af33774cf9b1893fee0) Thanks [@ardatan](https://github.com/ardatan)! - Hive Tracing setup can use a custom processor not requiring a target

## 1.3.11
### Patch Changes

- Updated dependencies [[`c75fd0a`](https://github.com/graphql-hive/gateway/commit/c75fd0a64730ab07a3a7115748841025e312f335)]:
  - @graphql-hive/logger@1.1.0
  - @graphql-hive/gateway-runtime@2.7.1
  - @graphql-mesh/transport-common@1.0.15

## 1.3.10
### Patch Changes

- Updated dependencies [[`107dcf2`](https://github.com/graphql-hive/gateway/commit/107dcf2e5f58aaf5feb6e69d7d6917cfb4f709dd)]:
  - @graphql-hive/gateway-runtime@2.7.0

## 1.3.9
### Patch Changes



- [#1957](https://github.com/graphql-hive/gateway/pull/1957) [`f5a5c41`](https://github.com/graphql-hive/gateway/commit/f5a5c41ddfc9044c27bc4568df5588b98d617b89) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.212.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.212.0) (from `^0.211.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.212.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.212.0) (from `^0.211.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.212.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.212.0) (from `^0.211.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.212.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.212.0) (from `^0.211.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.212.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.212.0) (from `^0.211.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.212.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.212.0) (from `^0.211.0`, in `dependencies`)


- [#1964](https://github.com/graphql-hive/gateway/pull/1964) [`054d627`](https://github.com/graphql-hive/gateway/commit/054d62774eb2e9d2f3eeaecb9c34ccfc85827680) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.70.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.70.0) (from `^0.69.0`, in `dependencies`)

## 1.3.8
### Patch Changes

- Updated dependencies [[`8028028`](https://github.com/graphql-hive/gateway/commit/8028028109a6e14d7bb332eb37e817082e1a8de2)]:
  - @graphql-hive/gateway-runtime@2.6.1

## 1.3.7
### Patch Changes

- Updated dependencies [[`88ca1bf`](https://github.com/graphql-hive/gateway/commit/88ca1bfbaf58bd83eab6ec86b6cdc4375608e881), [`88ca1bf`](https://github.com/graphql-hive/gateway/commit/88ca1bfbaf58bd83eab6ec86b6cdc4375608e881)]:
  - @graphql-hive/gateway-runtime@2.6.0

## 1.3.6
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.5.5

## 1.3.5
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.5.4

## 1.3.4
### Patch Changes



- [#1880](https://github.com/graphql-hive/gateway/pull/1880) [`0697fc4`](https://github.com/graphql-hive/gateway/commit/0697fc4f0ea7a72130e9f8918480b015cad506ff) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.211.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.211.0) (from `^0.210.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.69.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.69.0) (from `^0.68.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.211.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.211.0) (from `^0.210.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.211.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.211.0) (from `^0.210.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.211.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.211.0) (from `^0.210.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.211.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.211.0) (from `^0.210.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.211.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.211.0) (from `^0.210.0`, in `dependencies`)

## 1.3.3
### Patch Changes



- [#1847](https://github.com/graphql-hive/gateway/pull/1847) [`29b86e4`](https://github.com/graphql-hive/gateway/commit/29b86e4dfe38a217a19d25012f0f2125bc1634bb) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.209.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.209.0) (from `^0.208.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.209.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.209.0) (from `^0.208.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.209.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.209.0) (from `^0.208.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.209.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.209.0) (from `^0.208.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.209.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.209.0) (from `^0.208.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.209.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.209.0) (from `^0.208.0`, in `dependencies`)


- [#1856](https://github.com/graphql-hive/gateway/pull/1856) [`c4802be`](https://github.com/graphql-hive/gateway/commit/c4802be46fac65f945a07bf3e9d127b10fc6f119) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/core@^0.20.0` ↗︎](https://www.npmjs.com/package/@graphql-hive/core/v/0.20.0) (from `^0.19.0`, in `dependencies`)


- [#1858](https://github.com/graphql-hive/gateway/pull/1858) [`34b913d`](https://github.com/graphql-hive/gateway/commit/34b913d99d3719f7063e6570bd1ad180dc3ad9e9) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.210.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.210.0) (from `^0.209.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.68.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.68.0) (from `^0.67.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.210.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.210.0) (from `^0.209.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.210.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.210.0) (from `^0.209.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.210.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.210.0) (from `^0.209.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.210.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.210.0) (from `^0.209.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.210.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.210.0) (from `^0.209.0`, in `dependencies`)
- Updated dependencies [[`c4802be`](https://github.com/graphql-hive/gateway/commit/c4802be46fac65f945a07bf3e9d127b10fc6f119), [`f321cbd`](https://github.com/graphql-hive/gateway/commit/f321cbdf87bc68bbf6770bec963c86e2a35b50bf), [`d031026`](https://github.com/graphql-hive/gateway/commit/d031026ec2a0c273801bab3d81d2845f5838f15f), [`d031026`](https://github.com/graphql-hive/gateway/commit/d031026ec2a0c273801bab3d81d2845f5838f15f)]:
  - @graphql-hive/gateway-runtime@2.5.3
  - @graphql-hive/logger@1.0.10
  - @graphql-mesh/transport-common@1.0.14

## 1.3.2
### Patch Changes



- [#1837](https://github.com/graphql-hive/gateway/pull/1837) [`b1a4f60`](https://github.com/graphql-hive/gateway/commit/b1a4f60f1e31d3dc8c7afd816bd117eafb0c217f) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/core@^0.19.0` ↗︎](https://www.npmjs.com/package/@graphql-hive/core/v/0.19.0) (from `^0.18.0`, in `dependencies`)


- [#1842](https://github.com/graphql-hive/gateway/pull/1842) [`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^11.0.0` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/11.0.0) (from `^10.10.3`, in `dependencies`)
- Updated dependencies [[`b1a4f60`](https://github.com/graphql-hive/gateway/commit/b1a4f60f1e31d3dc8c7afd816bd117eafb0c217f), [`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f), [`93aa767`](https://github.com/graphql-hive/gateway/commit/93aa76755afc93085280646fb7cb14e6d02b4a7f)]:
  - @graphql-hive/gateway-runtime@2.5.2
  - @graphql-mesh/transport-common@1.0.13

## 1.3.1
### Patch Changes

- Updated dependencies [[`3046dc2`](https://github.com/graphql-hive/gateway/commit/3046dc2e0721c0dc55cb74889b0d21525a8a52ea)]:
  - @graphql-hive/gateway-runtime@2.5.1

## 1.3.0
### Minor Changes



- [#1786](https://github.com/graphql-hive/gateway/pull/1786) [`abd350b`](https://github.com/graphql-hive/gateway/commit/abd350b913c8938cf173a4a5e25b3ba6c04016fc) Thanks [@ardatan](https://github.com/ardatan)! - Respect both \`graphql-client-name\` and \`x-graphql-client-name\` for client name header, and both \`graphql-client-version\` and \`x-graphql-client-version\` for client version header by default if not configured otherwise.



- [#1791](https://github.com/graphql-hive/gateway/pull/1791) [`071b1e0`](https://github.com/graphql-hive/gateway/commit/071b1e0e5a8cc04bc2815fd8e77c5549727f7bb7) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - New attributes on http, graphql operation and subgraph execution to make it easier to find those "root" spans.
  
  - HTTP span: `hive.request: true` and `hive.request.id: <request-id>` if `requestId` exists
  - GraphQL operation : `hive.graphql: true`
  - Subgraph Execution : `hive.upstream: true`


- [#1791](https://github.com/graphql-hive/gateway/pull/1791) [`071b1e0`](https://github.com/graphql-hive/gateway/commit/071b1e0e5a8cc04bc2815fd8e77c5549727f7bb7) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Added `@graphql-hive/plugin-opentelemetry/attributes` module entrypoint exposing graphql and hive
  specific attributes. This was already exposed by the default entrypoint, but it now also has its own one.
  
  This fixes an issue with some bundler (like vite) that doesn't support importing non existent `.js`
  when only a `.d.ts` file exists.

### Patch Changes



- [#1791](https://github.com/graphql-hive/gateway/pull/1791) [`071b1e0`](https://github.com/graphql-hive/gateway/commit/071b1e0e5a8cc04bc2815fd8e77c5549727f7bb7) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Fix http span filter function that was not taken in account

- Updated dependencies [[`15b9e50`](https://github.com/graphql-hive/gateway/commit/15b9e5037fa74f8c1a8e662e196268a88642c27d), [`abd350b`](https://github.com/graphql-hive/gateway/commit/abd350b913c8938cf173a4a5e25b3ba6c04016fc), [`c913e6c`](https://github.com/graphql-hive/gateway/commit/c913e6cfec407d4d2da5b264d38047a9df8e09f0), [`a50d93a`](https://github.com/graphql-hive/gateway/commit/a50d93a0bc8f3c67de7449ad9102d3f3b60ea96a)]:
  - @graphql-hive/gateway-runtime@2.5.0

## 1.2.5
### Patch Changes

- Updated dependencies [[`7e33249`](https://github.com/graphql-hive/gateway/commit/7e332496179d213cf10f055b282ce30ab68279d1), [`db20a29`](https://github.com/graphql-hive/gateway/commit/db20a298c57c717495cbdbcaa6a8aa5b369da909), [`db20a29`](https://github.com/graphql-hive/gateway/commit/db20a298c57c717495cbdbcaa6a8aa5b369da909)]:
  - @graphql-hive/gateway-runtime@2.4.1

## 1.2.4
### Patch Changes



- [#1747](https://github.com/graphql-hive/gateway/pull/1747) [`8fdaef5`](https://github.com/graphql-hive/gateway/commit/8fdaef56d70998dacaed829c278fa7079062ad67) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/core@^0.18.0` ↗︎](https://www.npmjs.com/package/@graphql-hive/core/v/0.18.0) (from `^0.15.1`, in `dependencies`)
- Updated dependencies [[`8fdaef5`](https://github.com/graphql-hive/gateway/commit/8fdaef56d70998dacaed829c278fa7079062ad67), [`2cab632`](https://github.com/graphql-hive/gateway/commit/2cab632d9094ed76badccf01c1ab8c37bc24112b)]:
  - @graphql-hive/gateway-runtime@2.4.0

## 1.2.3
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.3.7

## 1.2.2
### Patch Changes



- [#1725](https://github.com/graphql-hive/gateway/pull/1725) [`0ded04f`](https://github.com/graphql-hive/gateway/commit/0ded04f56d9d9dea8c412e2e320fb89815108362) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/core@^0.15.1` ↗︎](https://www.npmjs.com/package/@graphql-hive/core/v/0.15.1) (from `^0.13.2`, in `dependencies`)
- Updated dependencies [[`0ded04f`](https://github.com/graphql-hive/gateway/commit/0ded04f56d9d9dea8c412e2e320fb89815108362), [`8ff2e47`](https://github.com/graphql-hive/gateway/commit/8ff2e471f368d5e41f91a7fe1f1b0e494ef3e6ff), [`9cfe2a5`](https://github.com/graphql-hive/gateway/commit/9cfe2a555fcbc9a70ba04b32d6844a7a795de624)]:
  - @graphql-hive/gateway-runtime@2.3.6

## 1.2.1
### Patch Changes



- [#1721](https://github.com/graphql-hive/gateway/pull/1721) [`3706a2c`](https://github.com/graphql-hive/gateway/commit/3706a2c044eadd54f2ab3e28e43d053e25f22fe4) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Have a default endpoint for Hive Tracing



- [#1721](https://github.com/graphql-hive/gateway/pull/1721) [`3706a2c`](https://github.com/graphql-hive/gateway/commit/3706a2c044eadd54f2ab3e28e43d053e25f22fe4) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Improved default resource service name and version to use Hive Gateway

## 1.2.0
### Minor Changes



- [#1611](https://github.com/graphql-hive/gateway/pull/1611) [`6a64d1d`](https://github.com/graphql-hive/gateway/commit/6a64d1d52e8cb4d845aae9696e1811ded9dbdd03) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - It is now possible to fully configure the OpenTelemetry setup when using `hiveTracingSetup`. You can now provide a `resource` and a `samplingRate` (among other options).


### Patch Changes



- [#1683](https://github.com/graphql-hive/gateway/pull/1683) [`4801627`](https://github.com/graphql-hive/gateway/commit/4801627ef16e963bed0052d0f071879004614a14) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/core@^0.13.1` ↗︎](https://www.npmjs.com/package/@graphql-hive/core/v/0.13.1) (from `^0.13.0`, in `dependencies`)


- [#1691](https://github.com/graphql-hive/gateway/pull/1691) [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/core@^0.13.2` ↗︎](https://www.npmjs.com/package/@graphql-hive/core/v/0.13.2) (from `^0.13.1`, in `dependencies`)
  - Updated dependency [`@graphql-tools/utils@^10.10.3` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.10.3) (from `^10.10.1`, in `dependencies`)
- Updated dependencies [[`4801627`](https://github.com/graphql-hive/gateway/commit/4801627ef16e963bed0052d0f071879004614a14), [`478d7e2`](https://github.com/graphql-hive/gateway/commit/478d7e25ef47fb8fb6183010a8bb61ac31688c55), [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb), [`a81b8b2`](https://github.com/graphql-hive/gateway/commit/a81b8b20ecdfda53fb77ae5fae3cbd508ab08936), [`ce83f35`](https://github.com/graphql-hive/gateway/commit/ce83f356cbeb2f8413689204275710e7d7a27822), [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb), [`7ecaf7e`](https://github.com/graphql-hive/gateway/commit/7ecaf7e8f658c4e4c1a91d1e8db3c1a8ceca51cb)]:
  - @graphql-hive/gateway-runtime@2.3.5
  - @graphql-hive/logger@1.0.9
  - @graphql-mesh/transport-common@1.0.12

## 1.1.2
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.3.4

## 1.1.1
### Patch Changes



- [#1677](https://github.com/graphql-hive/gateway/pull/1677) [`3fbf360`](https://github.com/graphql-hive/gateway/commit/3fbf3602bedbc4c4bb1947fcdca60bc27789ceb7) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.16` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.16) (from `^0.104.15`, in `dependencies`)
  - Updated dependency [`@graphql-mesh/utils@^0.104.16` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.104.16) (from `^0.104.15`, in `dependencies`)
- Updated dependencies [[`3fbf360`](https://github.com/graphql-hive/gateway/commit/3fbf3602bedbc4c4bb1947fcdca60bc27789ceb7), [`3fbf360`](https://github.com/graphql-hive/gateway/commit/3fbf3602bedbc4c4bb1947fcdca60bc27789ceb7)]:
  - @graphql-hive/gateway-runtime@2.3.3
  - @graphql-mesh/transport-common@1.0.11

## 1.1.0
### Minor Changes



- [#1653](https://github.com/graphql-hive/gateway/pull/1653) [`a3f2811`](https://github.com/graphql-hive/gateway/commit/a3f28110786231b95fe906914ac903eec6280899) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - New `ignoreRequest` OpenTelemetry API to allow other plugins (like Prometheus integration) to mark
  an HTTP Request to be excluded from OpenTelemetry tracing.
  
  ```ts
  import { hive } from '@graphql-hive/gateway/opentelemetry/api';
  import { defineConfig } from 'graphql-hive/gateway';
  
  export const gatewayConfig = defineConfig({
    openTelemetry: {
      traces: true,
    },
    plugins: () => [
      {
        instrumentation: {
          request: ({ request }) => {
            hive.ignoreRequest(request); // marks the request to be ignored by OTEL tracing
          },
        },
      },
    ],
  });
  ```
  
  I addition to this new API, the Prometheus integration now automatically marks metrics scraping
  request to be ignored.
  
  If you are defining a custom request span filter, a new payload attribute have been added so that
  you can respect (or not, depending on your needs) the ignored request list:
  
  ```ts
  import { defineConfig } from 'graphql-hive/gateway';
  
  export const gatewayConfig = defineConfig({
    openTelemetry: {
      traces: {
        spans: {
          http: ({ request, ignoredRequests }) => {
            // First check if the request is ignored. This is the default http span filter implementation.
            if (ignoredRequests.has(request)) {
              return false;
            }
  
            // Then apply your custom filtering
  
            return true;
          },
        },
      },
    },
  });
  ```

### Patch Changes



- [#1608](https://github.com/graphql-hive/gateway/pull/1608) [`9c789fb`](https://github.com/graphql-hive/gateway/commit/9c789fb11f6de80e781ff056cb5b98c548938bea) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.14` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.14) (from `^0.104.13`, in `dependencies`)
  - Updated dependency [`@graphql-mesh/utils@^0.104.14` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.104.14) (from `^0.104.13`, in `dependencies`)
  - Updated dependency [`@graphql-tools/utils@^10.10.1` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.10.1) (from `^10.9.1`, in `dependencies`)
  - Updated dependency [`@opentelemetry/api-logs@^0.207.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.207.0) (from `^0.206.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.66.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.66.0) (from `^0.65.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/context-async-hooks@^2.2.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/context-async-hooks/v/2.2.0) (from `^2.1.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/core@^2.2.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/core/v/2.2.0) (from `^2.1.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.207.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.207.0) (from `^0.206.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.207.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.207.0) (from `^0.206.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.207.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.207.0) (from `^0.206.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/resources@^2.2.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/resources/v/2.2.0) (from `^2.1.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.207.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.207.0) (from `^0.206.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.207.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.207.0) (from `^0.206.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-trace-base@^2.2.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-trace-base/v/2.2.0) (from `^2.1.0`, in `dependencies`)


- [#1662](https://github.com/graphql-hive/gateway/pull/1662) [`27789de`](https://github.com/graphql-hive/gateway/commit/27789de7967cb5299d471c00434591f309b978ff) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^10.10.1` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.10.1) (from `^10.10.0`, in `dependencies`)


- [#1669](https://github.com/graphql-hive/gateway/pull/1669) [`1bfac64`](https://github.com/graphql-hive/gateway/commit/1bfac649f00f1b5ac830813030cec64522fea29f) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.15` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.15) (from `^0.104.14`, in `dependencies`)
  - Updated dependency [`@graphql-mesh/utils@^0.104.15` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.104.15) (from `^0.104.14`, in `dependencies`)


- [#1670](https://github.com/graphql-hive/gateway/pull/1670) [`49e3623`](https://github.com/graphql-hive/gateway/commit/49e362308a09837561b6b509a822d6b62237c54e) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.208.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.208.0) (from `^0.207.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.67.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.67.0) (from `^0.66.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.208.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.208.0) (from `^0.207.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.208.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.208.0) (from `^0.207.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.208.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.208.0) (from `^0.207.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.208.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.208.0) (from `^0.207.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.208.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.208.0) (from `^0.207.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/semantic-conventions@^1.38.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/semantic-conventions/v/1.38.0) (from `^1.37.0`, in `dependencies`)
- Updated dependencies [[`9c789fb`](https://github.com/graphql-hive/gateway/commit/9c789fb11f6de80e781ff056cb5b98c548938bea), [`810e12b`](https://github.com/graphql-hive/gateway/commit/810e12bd5d24f90ade73f3b257a16277d2731355), [`27789de`](https://github.com/graphql-hive/gateway/commit/27789de7967cb5299d471c00434591f309b978ff), [`d678113`](https://github.com/graphql-hive/gateway/commit/d678113debfe28095ed6e09c2abba4451a42608a), [`1bfac64`](https://github.com/graphql-hive/gateway/commit/1bfac649f00f1b5ac830813030cec64522fea29f), [`17bbebd`](https://github.com/graphql-hive/gateway/commit/17bbebd241c4285068a6f7045427869d3ca1b1ec), [`3f6b99d`](https://github.com/graphql-hive/gateway/commit/3f6b99d152cbcc17d4ec3c97bc48dae452982151), [`1f58197`](https://github.com/graphql-hive/gateway/commit/1f58197a60882c79430e59638b9396071137a221), [`9c789fb`](https://github.com/graphql-hive/gateway/commit/9c789fb11f6de80e781ff056cb5b98c548938bea), [`9c789fb`](https://github.com/graphql-hive/gateway/commit/9c789fb11f6de80e781ff056cb5b98c548938bea), [`27789de`](https://github.com/graphql-hive/gateway/commit/27789de7967cb5299d471c00434591f309b978ff), [`d678113`](https://github.com/graphql-hive/gateway/commit/d678113debfe28095ed6e09c2abba4451a42608a), [`1bfac64`](https://github.com/graphql-hive/gateway/commit/1bfac649f00f1b5ac830813030cec64522fea29f), [`3f6b99d`](https://github.com/graphql-hive/gateway/commit/3f6b99d152cbcc17d4ec3c97bc48dae452982151), [`c754a96`](https://github.com/graphql-hive/gateway/commit/c754a96d49ea69f54f57a8f1b01baf9d2fb947b6)]:
  - @graphql-hive/gateway-runtime@2.3.2
  - @graphql-hive/logger@1.0.8
  - @graphql-mesh/transport-common@1.0.10

## 1.0.15
### Patch Changes



- [#1654](https://github.com/graphql-hive/gateway/pull/1654) [`efed5e0`](https://github.com/graphql-hive/gateway/commit/efed5e0c257edcacb51dae7f670c2026a747a851) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-tools/utils@^10.10.0` ↗︎](https://www.npmjs.com/package/@graphql-tools/utils/v/10.10.0) (from `^10.9.1`, in `dependencies`)
- Updated dependencies [[`efed5e0`](https://github.com/graphql-hive/gateway/commit/efed5e0c257edcacb51dae7f670c2026a747a851), [`efed5e0`](https://github.com/graphql-hive/gateway/commit/efed5e0c257edcacb51dae7f670c2026a747a851)]:
  - @graphql-hive/gateway-runtime@2.3.1
  - @graphql-mesh/transport-common@1.0.9

## 1.0.14
### Patch Changes



- [#1637](https://github.com/graphql-hive/gateway/pull/1637) [`aa1cb63`](https://github.com/graphql-hive/gateway/commit/aa1cb635583e41ed0f8ebe7ae4897feedec50a71) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.14` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.14) (from `^0.104.13`, in `dependencies`)
  - Updated dependency [`@graphql-mesh/utils@^0.104.14` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.104.14) (from `^0.104.13`, in `dependencies`)
- Updated dependencies [[`aa1cb63`](https://github.com/graphql-hive/gateway/commit/aa1cb635583e41ed0f8ebe7ae4897feedec50a71), [`4a5b67d`](https://github.com/graphql-hive/gateway/commit/4a5b67de55f3aabb775903fb41d935fd64c5296d), [`bcadf1c`](https://github.com/graphql-hive/gateway/commit/bcadf1cee54b62ed13fbcc02d3e6624eddea707b), [`aa1cb63`](https://github.com/graphql-hive/gateway/commit/aa1cb635583e41ed0f8ebe7ae4897feedec50a71), [`4a5b67d`](https://github.com/graphql-hive/gateway/commit/4a5b67de55f3aabb775903fb41d935fd64c5296d), [`af7a7de`](https://github.com/graphql-hive/gateway/commit/af7a7de0ebd81a5b41702052a3ddf466f5d84437)]:
  - @graphql-hive/gateway-runtime@2.3.0
  - @graphql-mesh/transport-common@1.0.8

## 1.0.13
### Patch Changes



- [#1618](https://github.com/graphql-hive/gateway/pull/1618) [`c449385`](https://github.com/graphql-hive/gateway/commit/c449385cf7a80efbc0387798ab7a86a12f51d3d9) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.207.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.207.0) (from `^0.206.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/context-async-hooks@^2.2.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/context-async-hooks/v/2.2.0) (from `^2.1.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/core@^2.2.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/core/v/2.2.0) (from `^2.1.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.207.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.207.0) (from `^0.206.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.207.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.207.0) (from `^0.206.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.207.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.207.0) (from `^0.206.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/resources@^2.2.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/resources/v/2.2.0) (from `^2.1.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.207.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.207.0) (from `^0.206.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.207.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.207.0) (from `^0.206.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-trace-base@^2.2.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-trace-base/v/2.2.0) (from `^2.1.0`, in `dependencies`)


- [#1620](https://github.com/graphql-hive/gateway/pull/1620) [`606d649`](https://github.com/graphql-hive/gateway/commit/606d649a3a7e5eb0091b0125bf6cb83045f03e2d) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.66.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.66.0) (from `^0.65.0`, in `dependencies`)
- Updated dependencies [[`19a6cc4`](https://github.com/graphql-hive/gateway/commit/19a6cc45572afdfdae8d6daf6340da489ddd6b0f), [`40139dc`](https://github.com/graphql-hive/gateway/commit/40139dcdc257785acba3126e22451b5688ff7773), [`d2b3dff`](https://github.com/graphql-hive/gateway/commit/d2b3dff99cc08c4e7a7c551c067e90239671febb), [`b0cf7bb`](https://github.com/graphql-hive/gateway/commit/b0cf7bbb3ec1c1c1d18e7b064b2d9d7d2f8c9a2e), [`a8458b2`](https://github.com/graphql-hive/gateway/commit/a8458b24e71fda37a515eaf9ac9af43a73e7823f)]:
  - @graphql-hive/gateway-runtime@2.2.0
  - @graphql-hive/logger@1.0.7
  - @graphql-mesh/transport-common@1.0.7

## 1.0.12
### Patch Changes



- [#1589](https://github.com/graphql-hive/gateway/pull/1589) [`b08458f`](https://github.com/graphql-hive/gateway/commit/b08458f2a240e2bd8330aa6b14740b087072ead1) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.206.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.206.0) (from `^0.205.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.65.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.65.0) (from `^0.64.6`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.206.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.206.0) (from `^0.205.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.206.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.206.0) (from `^0.205.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.206.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.206.0) (from `^0.205.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.206.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.206.0) (from `^0.205.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.206.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.206.0) (from `^0.205.0`, in `dependencies`)


- [#1530](https://github.com/graphql-hive/gateway/pull/1530) [`1f419db`](https://github.com/graphql-hive/gateway/commit/1f419db02ebe493f3563e80e0890403a7c080d80) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Fix missing attributes when a graphql operation parsing or validation fails.

- Updated dependencies [[`b535a8c`](https://github.com/graphql-hive/gateway/commit/b535a8cbac463e39c896e582692a282b22d6e84f), [`055fd6b`](https://github.com/graphql-hive/gateway/commit/055fd6bd52d0f35f009abe03fdc049e1132f5815), [`29e0608`](https://github.com/graphql-hive/gateway/commit/29e06081ead54a325232c6737dd6c2651f086099), [`8c4138d`](https://github.com/graphql-hive/gateway/commit/8c4138df152d195daa1d78ea22ddb7cea2387e20)]:
  - @graphql-hive/gateway-runtime@2.1.9

## 1.0.11
### Patch Changes



- [#1573](https://github.com/graphql-hive/gateway/pull/1573) [`ad8ff45`](https://github.com/graphql-hive/gateway/commit/ad8ff4573f73a9f0e9fa96476c6a1647a97df4ec) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.64.6` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.64.6) (from `^0.64.1`, in `dependencies`)
- Updated dependencies [[`a79f81e`](https://github.com/graphql-hive/gateway/commit/a79f81e04b17fcd089eff5839f4f6797c2ae1274), [`458db4c`](https://github.com/graphql-hive/gateway/commit/458db4cb53960d92ce81a148aaf63671bf7b01ee), [`91a848b`](https://github.com/graphql-hive/gateway/commit/91a848bf2db0b65f2751aaf0b2ebea9ae580e66d), [`883cd5a`](https://github.com/graphql-hive/gateway/commit/883cd5af9bc9badd0adc5596eb6a8cad741a3cb4), [`91a848b`](https://github.com/graphql-hive/gateway/commit/91a848bf2db0b65f2751aaf0b2ebea9ae580e66d)]:
  - @graphql-hive/gateway-runtime@2.1.8
  - @graphql-hive/logger@1.0.6
  - @graphql-mesh/transport-common@1.0.6

## 1.0.10
### Patch Changes

- Updated dependencies [[`5e511ca`](https://github.com/graphql-hive/gateway/commit/5e511ca9cc555577936bba942c8b3ff0796b015e), [`5e511ca`](https://github.com/graphql-hive/gateway/commit/5e511ca9cc555577936bba942c8b3ff0796b015e)]:
  - @graphql-hive/gateway-runtime@2.1.7
  - @graphql-hive/logger@1.0.5
  - @graphql-mesh/transport-common@1.0.5

## 1.0.9
### Patch Changes

- Updated dependencies []:
  - @graphql-hive/gateway-runtime@2.1.6

## 1.0.8
### Patch Changes



- [#1524](https://github.com/graphql-hive/gateway/pull/1524) [`d7b48a7`](https://github.com/graphql-hive/gateway/commit/d7b48a778344145478f0d3e1e1e188124181f0f2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.13` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.13) (from `^0.104.12`, in `dependencies`)
  - Updated dependency [`@graphql-mesh/utils@^0.104.13` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.104.13) (from `^0.104.12`, in `dependencies`)
- Updated dependencies [[`706b6f4`](https://github.com/graphql-hive/gateway/commit/706b6f47f1e06ec2460d7ae11307108ce08e2607), [`bb2621c`](https://github.com/graphql-hive/gateway/commit/bb2621ce85c42ccbc97c6ca128f959bcb2bb6475), [`d7b48a7`](https://github.com/graphql-hive/gateway/commit/d7b48a778344145478f0d3e1e1e188124181f0f2), [`bb2621c`](https://github.com/graphql-hive/gateway/commit/bb2621ce85c42ccbc97c6ca128f959bcb2bb6475), [`d7b48a7`](https://github.com/graphql-hive/gateway/commit/d7b48a778344145478f0d3e1e1e188124181f0f2), [`9da33f9`](https://github.com/graphql-hive/gateway/commit/9da33f960aaf9693f988e09396aa1d76ce890616)]:
  - @graphql-hive/gateway-runtime@2.1.5
  - @graphql-hive/logger@1.0.4
  - @graphql-mesh/transport-common@1.0.4

## 1.0.7
### Patch Changes



- [#1472](https://github.com/graphql-hive/gateway/pull/1472) [`8080944`](https://github.com/graphql-hive/gateway/commit/8080944849e65d18203b4ca39be6a991d7bf6aaa) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/api-logs@^0.205.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.205.0) (from `^0.203.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/auto-instrumentations-node@^0.64.1` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.64.1) (from `^0.62.1`, in `dependencies`)
  - Updated dependency [`@opentelemetry/context-async-hooks@^2.1.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/context-async-hooks/v/2.1.0) (from `^2.0.1`, in `dependencies`)
  - Updated dependency [`@opentelemetry/core@^2.1.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/core/v/2.1.0) (from `^2.0.1`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.205.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.205.0) (from `^0.203.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.205.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.205.0) (from `^0.203.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.205.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.205.0) (from `^0.203.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/resources@^2.1.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/resources/v/2.1.0) (from `^2.0.1`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-logs@^0.205.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.205.0) (from `^0.203.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-node@^0.205.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.205.0) (from `^0.203.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-trace-base@^2.1.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-trace-base/v/2.1.0) (from `^2.0.1`, in `dependencies`)
  - Updated dependency [`@opentelemetry/semantic-conventions@^1.37.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/semantic-conventions/v/1.37.0) (from `^1.36.0`, in `dependencies`)
- Updated dependencies [[`babf7db`](https://github.com/graphql-hive/gateway/commit/babf7db20468b409af274974591eeadfd51b27b1), [`59739ea`](https://github.com/graphql-hive/gateway/commit/59739ea706d36d800f4d50b52be66ce4a6a892e2), [`b343aad`](https://github.com/graphql-hive/gateway/commit/b343aadb7de0b1258d626fca504acb08ac01168c)]:
  - @graphql-hive/gateway-runtime@2.1.4

## 1.0.7
### Patch Changes



- [#1473](https://github.com/graphql-hive/gateway/pull/1473) [`838ffec`](https://github.com/graphql-hive/gateway/commit/838ffecb2ad3d4ef6bbb65607a56302cb45e2f14) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@whatwg-node/promise-helpers@1.3.2` ↗︎](https://www.npmjs.com/package/@whatwg-node/promise-helpers/v/1.3.2) (from `1.3.0`, in `dependencies`)
- Updated dependencies [[`3751dbf`](https://github.com/graphql-hive/gateway/commit/3751dbf6a47fdb0312de41d72483862c6416c5db), [`838ffec`](https://github.com/graphql-hive/gateway/commit/838ffecb2ad3d4ef6bbb65607a56302cb45e2f14), [`950ebd1`](https://github.com/graphql-hive/gateway/commit/950ebd1d1686846b59b555695c1738e25fd3268e), [`d722331`](https://github.com/graphql-hive/gateway/commit/d722331dca64ecb5a61cf9c9ad4b93e42f737350), [`950ebd1`](https://github.com/graphql-hive/gateway/commit/950ebd1d1686846b59b555695c1738e25fd3268e), [`fe99f74`](https://github.com/graphql-hive/gateway/commit/fe99f74dd11fdf2928ca7080d4d2e5dfd1e2f18e), [`9b60107`](https://github.com/graphql-hive/gateway/commit/9b60107dbee1b6581679d25e52ce19c366bfe344), [`856f012`](https://github.com/graphql-hive/gateway/commit/856f01287f537c502b1bcec58799890572ddd009)]:
  - @graphql-hive/gateway-runtime@2.1.3
  - @graphql-hive/logger@1.0.3
  - @graphql-mesh/transport-common@1.0.3

## 1.0.6
### Patch Changes

- Updated dependencies [[`70c5010`](https://github.com/graphql-hive/gateway/commit/70c5010b40643a6da0ca5e84a90a5c3ba126107f)]:
  - @graphql-hive/gateway-runtime@2.1.2

## 1.0.5
### Patch Changes

- Updated dependencies [[`7212b86`](https://github.com/graphql-hive/gateway/commit/7212b86f3de663d7026de1256494c2fd4fecc5b1)]:
  - @graphql-hive/gateway-runtime@2.1.1

## 1.0.4
### Patch Changes



- [#1454](https://github.com/graphql-hive/gateway/pull/1454) [`7020674`](https://github.com/graphql-hive/gateway/commit/70206747f0f1ffaddb4b77742bec053bcd90e494) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Moves the `configureDiagLogger` option from plugin to `openTelemetrySetup` utility. This fixes missing first logs, and allows us to correlate Hive log level with OTEL log level.



- [#1454](https://github.com/graphql-hive/gateway/pull/1454) [`7020674`](https://github.com/graphql-hive/gateway/commit/70206747f0f1ffaddb4b77742bec053bcd90e494) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Fix the recording of validation errors.



- [#1454](https://github.com/graphql-hive/gateway/pull/1454) [`7020674`](https://github.com/graphql-hive/gateway/commit/70206747f0f1ffaddb4b77742bec053bcd90e494) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Fix root OTEL context getters.

- Updated dependencies [[`bcb9407`](https://github.com/graphql-hive/gateway/commit/bcb94071daccb1698439d364ccc37146aa4c5032), [`e758071`](https://github.com/graphql-hive/gateway/commit/e758071ed64ec26baf8c2d1d71bc27275291b018), [`6495780`](https://github.com/graphql-hive/gateway/commit/6495780516c11e6668ab827113b7edfb6379b5f2)]:
  - @graphql-hive/gateway-runtime@2.1.0

## 1.0.3
### Patch Changes



- [#1450](https://github.com/graphql-hive/gateway/pull/1450) [`ab05e3f`](https://github.com/graphql-hive/gateway/commit/ab05e3f899b017067e0eb42301516d4fdf3b816d) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.11` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.11) (from `^0.104.8`, in `dependencies`)


- [#1455](https://github.com/graphql-hive/gateway/pull/1455) [`b6f985b`](https://github.com/graphql-hive/gateway/commit/b6f985b0456ba7556cc299368892ffc5f7d4817e) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  
  - Updated dependency [`@graphql-mesh/types@^0.104.12` ↗︎](https://www.npmjs.com/package/@graphql-mesh/types/v/0.104.12) (from `^0.104.11`, in `dependencies`)
  - Updated dependency [`@graphql-mesh/utils@^0.104.12` ↗︎](https://www.npmjs.com/package/@graphql-mesh/utils/v/0.104.12) (from `^0.104.11`, in `dependencies`)
- Updated dependencies [[`ab05e3f`](https://github.com/graphql-hive/gateway/commit/ab05e3f899b017067e0eb42301516d4fdf3b816d), [`b0e5568`](https://github.com/graphql-hive/gateway/commit/b0e55688d4fc22d0bfbf664de52e78e9642d7014), [`b6f985b`](https://github.com/graphql-hive/gateway/commit/b6f985b0456ba7556cc299368892ffc5f7d4817e), [`b0e5568`](https://github.com/graphql-hive/gateway/commit/b0e55688d4fc22d0bfbf664de52e78e9642d7014), [`ab05e3f`](https://github.com/graphql-hive/gateway/commit/ab05e3f899b017067e0eb42301516d4fdf3b816d), [`b0e5568`](https://github.com/graphql-hive/gateway/commit/b0e55688d4fc22d0bfbf664de52e78e9642d7014), [`b6f985b`](https://github.com/graphql-hive/gateway/commit/b6f985b0456ba7556cc299368892ffc5f7d4817e), [`b6f985b`](https://github.com/graphql-hive/gateway/commit/b6f985b0456ba7556cc299368892ffc5f7d4817e), [`105c10d`](https://github.com/graphql-hive/gateway/commit/105c10dbe2ef269b83a524927c4ba9e63631b055), [`105c10d`](https://github.com/graphql-hive/gateway/commit/105c10dbe2ef269b83a524927c4ba9e63631b055), [`b0e5568`](https://github.com/graphql-hive/gateway/commit/b0e55688d4fc22d0bfbf664de52e78e9642d7014)]:
  - @graphql-hive/gateway-runtime@2.0.3
  - @graphql-hive/logger@1.0.2
  - @graphql-mesh/transport-common@1.0.2

## 1.0.2
### Patch Changes

- Updated dependencies [[`20f4880`](https://github.com/graphql-hive/gateway/commit/20f48801dbab0aaccc7aa68f0447f7f5504cb0f7)]:
  - @graphql-hive/gateway-runtime@2.0.2

## 1.0.1
### Patch Changes



- [#1439](https://github.com/graphql-hive/gateway/pull/1439) [`65eef45`](https://github.com/graphql-hive/gateway/commit/65eef45eb372f20afa7907a2be1c9cef345bb893) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Create default logger if not supplied when setting up

- Updated dependencies [[`65eef45`](https://github.com/graphql-hive/gateway/commit/65eef45eb372f20afa7907a2be1c9cef345bb893)]:
  - @graphql-hive/gateway-runtime@2.0.1
  - @graphql-mesh/transport-common@1.0.1

## 1.0.0
### Major Changes



- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Drop Node 18 support
  
  Least supported Node version is now v20.


- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - This plugin has been renamed from `@graphql-mesh/plugin-opentelemetry` to `@graphql-hive/plugin-opentelemetry`
  
  `@graphql-mesh/plugin-opentelemetry` is now deprecated and you are advised to upgrade and use the new `@graphql-hive/plugin-opentelemetry`. Please find the necessary documentation on the [Hive Gateway documentation website](https://the-guild.dev/graphql/hive/docs/gateway).
  
  ```diff
  - @graphql-mesh/plugin-opentelemetry
  + @graphql-hive/plugin-opentelemetry
  ```


- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Introduce and use the new Hive Logger
  
  - [Read more about it on the Hive Logger documentation here.](https://the-guild.dev/graphql/hive/docs/logger)
  
  - If coming from Hive Gateway v1, [read the migration guide here.](https://the-guild.dev/graphql/hive/docs/migration-guides/gateway-v1-v2)


- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - The OpenTelemetry integration have been entirely overhauled.
  
  **This Release contains breaking changes, please read [Breaking Changes](#breaking-changes) section below**
  
  ## Improvements
  
  ### Span parenting
  
  The spans of the different phases of the request handling have been fixed.
  
  Now, spans are parented as expected, and Hive Gateway is now compatible with Grafana's "critical path" feature.
  
  #### Context Manager
  
  By default, if `initializeNodeSDK` is `true` (default), the plugin will try to install an `AsyncLocalStorage` based Context Manager.
  
  You can configure an alternative context manager (or entirely disable it) with `contextManager` new option.
  
  #### Extended span coverage
  
  Spans also now covers the entire duration of each phases, including the plugin hooks execution.
  
  ### Custom spans and standard instrumentation support
  
  We are now fully compatible with OpenTelemetry Context, meaning you can now create custom spans
  inside your plugins, or enable standard OTEL instrumentation like Node SDK.
  
  The custom spans will be parented correctly thanks to OTEL Context.
  
  ```ts
  const useMyPlugin = () => {
    const tracer = otel.trace.getTracer('hive-gateway');
    return {
      async onExecute() {
        await otel.startActiveSpan('my-custom-span', async () => {
          // do something
        });
      },
    };
  };
  ```
  
  You can also enable Node SDK standard instrumentations (or instrumentation specific to your runtime).
  They will also be parented correctly:
  
  ```ts
  // otel-setup.ts
  import otel from '@opentelemetry/api';
  import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
  import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
  import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
  import { NodeSDK } from '@opentelemetry/sdk-node';
  import './setup.js';
  import { defineConfig } from '@graphql-hive/gateway';
  
  const sdk = new NodeSDK({
    traceExporter: new OTLPTraceExporter({
      url: 'http://localhost:4318/v1/traces',
    }),
    // Enable Node standard instrumentations
    instrumentations: [getNodeAutoInstrumentations()],
    serviceName: 'hive-gateway',
  });
  
  sdk.start();
  
  // This is required for the OTEL context to be properly propagated and spans correlated with Hive's integration.
  otel.context.setGlobalContextManager(new AsyncLocalStorageContextManager());
  
  // gateway.config.ts
  import { defineConfig } from '@graphql-hive/gateway';
  
  export const gatewayConfig = defineConfig({
    opentelemetry: {
      initializeNodeSDK: false,
    },
  });
  ```
  
  ### New `graphql.operation` span with Batched Queries support
  
  The plugin now exports a new span `graphql.operation <Operation Name>` which represent the handling of a graphql operation.
  
  This enables the support of Batched queries. If enabled the root `POST /graphql` span will contain
  one `graphql.operation <Operation Name>` span for each graphql operation contained in the HTTP request.
  
  ### Support of Upstream Retry
  
  The plugin now support standard OTEL attribute for request retry (`http.request.resend_count`).
  
  If enabled, you will see one `http.fetch` span for each try under `subgraph.execute (<subgraph name>)` spans.
  
  ### Support of custom attributes
  
  Thanks to OTEL Context, you can now add custom attributes to the current span:
  
  ```ts
  import otel from '@opentelemetry/api'
  
  const useMyPlugin = () => ({
    async onRequestParse({ request }) => ({
      const userId = await getUserIdForRequest(request);
      otel.trace.getSpan()?.setAttribute('user_id', userId);
    })
  })
  ```
  
  ## Breaking Changes
  
  ### Spans Parenting
  
  Spans are now parented correctly, which can break your Grafana (or other visualization and alerting tools) setup.
  Please carefully review your span queries to check if they rely on span parent.
  
  ### Spans configuration
  
  Spans can be skipped based on the result of a predicate function. The parameter of those functions have been narrowed down, and contains less data.
  
  If your configuration contains skip functions, please review the types to adapt to the new API.
  
  ### Async Local Storage Context Manager
  
  When `initializeNodeSDK` is set to `true` (the default), the plugin tries to enable an Async Local Storage based Context Manager.
  This is needed to ensure correct correlation of spans created outside of the plugin.
  
  While this should not break anything, the usage of `AsyncLocalStorage` can slightly reduce performances of the Gateway.
  
  If you don't need to correlate with any OTEL official instrumentations or don't need OTEL context for custom spans, you can disable it by setting the `contextManager` option:
  
  ```ts
  import { defineConfig } from '@graphql-hive/gateway';
  
  export const gatewayConfig = defineConfig({
    opentelemetry: {
      contextManager: false,
    },
  });
  ```


- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - **Breaking Change**: Removal of the Azure exporter (`createAzureMonitorExporter`). Please use `@azure/monitor-opentelemetry-exporter` directly instead.


### Minor Changes



- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Add a configurable sampling rate. The sampling strategy relies on a determenistic probability sampler with a parent priority, meaning that if a span is sampled, all its children spans will also be sampled.



- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Add support of Yoga. This plugin is now usable in Yoga too, which allows for better opentelemetry traces in subgraphs.


### Patch Changes



- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - dependencies updates:
  
  - Updated dependency [`@opentelemetry/core@^2.0.1` ↗︎](https://www.npmjs.com/package/@opentelemetry/core/v/2.0.1) (from `^1.30.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-grpc@^0.203.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-grpc/v/0.203.0) (from `^0.57.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/exporter-trace-otlp-http@^0.203.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-http/v/0.203.0) (from `^0.57.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/instrumentation@^0.203.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/instrumentation/v/0.203.0) (from `^0.57.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/resources@^2.0.1` ↗︎](https://www.npmjs.com/package/@opentelemetry/resources/v/2.0.1) (from `^1.29.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/sdk-trace-base@^2.0.1` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-trace-base/v/2.0.1) (from `^1.29.0`, in `dependencies`)
  - Updated dependency [`@opentelemetry/semantic-conventions@^1.36.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/semantic-conventions/v/1.36.0) (from `^1.28.0`, in `dependencies`)
  - Updated dependency [`@whatwg-node/promise-helpers@1.3.0` ↗︎](https://www.npmjs.com/package/@whatwg-node/promise-helpers/v/1.3.0) (from `^1.3.0`, in `dependencies`)
  - Added dependency [`@graphql-hive/core@^0.13.0` ↗︎](https://www.npmjs.com/package/@graphql-hive/core/v/0.13.0) (to `dependencies`)
  - Added dependency [`@graphql-hive/logger@workspace:^` ↗︎](https://www.npmjs.com/package/@graphql-hive/logger/v/workspace:^) (to `dependencies`)
  - Added dependency [`@opentelemetry/api-logs@^0.203.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/api-logs/v/0.203.0) (to `dependencies`)
  - Added dependency [`@opentelemetry/auto-instrumentations-node@^0.62.1` ↗︎](https://www.npmjs.com/package/@opentelemetry/auto-instrumentations-node/v/0.62.1) (to `dependencies`)
  - Added dependency [`@opentelemetry/context-async-hooks@^2.0.1` ↗︎](https://www.npmjs.com/package/@opentelemetry/context-async-hooks/v/2.0.1) (to `dependencies`)
  - Added dependency [`@opentelemetry/sdk-logs@^0.203.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-logs/v/0.203.0) (to `dependencies`)
  - Added dependency [`@opentelemetry/sdk-node@^0.203.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-node/v/0.203.0) (to `dependencies`)
  - Removed dependency [`@azure/monitor-opentelemetry-exporter@^1.0.0-beta.27` ↗︎](https://www.npmjs.com/package/@azure/monitor-opentelemetry-exporter/v/1.0.0) (from `dependencies`)
  - Removed dependency [`@opentelemetry/exporter-zipkin@^1.29.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/exporter-zipkin/v/1.29.0) (from `dependencies`)
  - Removed dependency [`@opentelemetry/sdk-trace-web@^1.29.0` ↗︎](https://www.npmjs.com/package/@opentelemetry/sdk-trace-web/v/1.29.0) (from `dependencies`)


- [#956](https://github.com/graphql-hive/gateway/pull/956) [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a) Thanks [@EmrysMyrddin](https://github.com/EmrysMyrddin)! - Fix the types exporters factories, the configuration is actually optional. All parameters can be determined from environement variables.

- Updated dependencies [[`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a), [`46d2661`](https://github.com/graphql-hive/gateway/commit/46d26615c2c3c5f936c1d1bca1d03b025c1ce86a)]:
  - @graphql-hive/gateway-runtime@2.0.0
  - @graphql-mesh/transport-common@1.0.0
  - @graphql-hive/logger@1.0.1
