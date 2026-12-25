# @graphql-hive/plugin-mcp

## 1.0.1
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

## 1.0.0
### Major Changes



- [#2670](https://github.com/graphql-hive/gateway/pull/2670) [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Drop GraphQL v15 (and older) support. Only GraphQL v16 and v17 are supported now.
  
  Upgrade to `graphql@^16` or `graphql@^17`. Hive Gateway packages require `graphql@^16.9.0` or later.
  
  `@graphql-tools/stitch` no longer reads legacy `#` comment descriptions (`commentDescriptions`, removed in GraphQL v16) from type definitions; use string descriptions (`"""..."""`) instead.


- [#2670](https://github.com/graphql-hive/gateway/pull/2670) [`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Drop Node.js 20 support. The minimum supported Node.js version is now 22.15.0.
  
  Upgrade to Node.js 22.15.0 or later.

### Patch Changes

- Updated dependencies [[`1204709`](https://github.com/graphql-hive/gateway/commit/12047092208631559c48d147d861815d63d953c2)]:
  - @graphql-hive/logger@2.0.0

## 0.2.4
### Patch Changes



- [#2757](https://github.com/graphql-hive/gateway/pull/2757) [`5bff6f5`](https://github.com/graphql-hive/gateway/commit/5bff6f566edf402558fc3dc84d34b4c4c5497ce2) Thanks [@RMHonor](https://github.com/RMHonor)! - Allow `null` in the generated tool `outputSchema` for nullable GraphQL fields
  
  **Behaviour change:** the `outputSchema` published in `tools/list` previously ignored nullability, so `T` and `T!` produced the same schema. GraphQL returns an explicit `null` for nullable fields, which violated that schema and made MCP hosts that validate `structuredContent` (such as Claude Desktop) reject the tool result.
  
  Nullable fields now allow `null` (e.g. `{ "type": ["string", "null"] }`, with `null` added to `enum` for nullable enums, or `anyOf` with `{ "type": "null" }` for types without a single `type` such as unions). `NonNull` fields stay strict and the root schema is still a plain `object`. Clients that inspect `outputSchema` programmatically will now see `type` as an array for nullable fields.

## 0.2.3
### Patch Changes



- [#2657](https://github.com/graphql-hive/gateway/pull/2657) [`c3d7794`](https://github.com/graphql-hive/gateway/commit/c3d77944aea67b53a18cd3688dc3a5dd6aae75be) Thanks [@n1ru4l](https://github.com/n1ru4l)! - Fix MCP tool calls failing on Bun with GraphQL Yoga v5.24+
  
  The JSON-RPC body is now read from a clone of the request, leaving the original body untouched for Yoga's request body size limit.
- Updated dependencies [[`5267e90`](https://github.com/graphql-hive/gateway/commit/5267e90a49891730ffb29ab599badd11dc01ce4f), [`5267e90`](https://github.com/graphql-hive/gateway/commit/5267e90a49891730ffb29ab599badd11dc01ce4f)]:
  - @graphql-hive/logger@1.2.0

## 0.2.2
### Patch Changes



- [`62175b8`](https://github.com/graphql-hive/gateway/commit/62175b81b04237825372370de04dbdc11c239a01) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Use semver dependencies matched by minor

## 0.2.1
### Patch Changes



- [#2614](https://github.com/graphql-hive/gateway/pull/2614) [`f549a09`](https://github.com/graphql-hive/gateway/commit/f549a099824d1eb37a7a77f321db766e16b2f0fd) Thanks [@jdolle](https://github.com/jdolle)! - dependencies updates:
  
  - Updated dependency [`@graphql-hive/core@0.22.1` ↗︎](https://www.npmjs.com/package/@graphql-hive/core/v/0.22.1) (from `0.21.1-alpha-20260604213042-0d6112116193a921a379bbc3b917702c29368479`, in `dependencies`)


- [#2614](https://github.com/graphql-hive/gateway/pull/2614) [`f549a09`](https://github.com/graphql-hive/gateway/commit/f549a099824d1eb37a7a77f321db766e16b2f0fd) Thanks [@jdolle](https://github.com/jdolle)! - Depend on the `0.22.1` release of `@graphql-hive/core` instead of a `0.21.1` alpha snapshot.

## 0.2.0
### Minor Changes



- [#2408](https://github.com/graphql-hive/gateway/pull/2408) [`df9fe8c`](https://github.com/graphql-hive/gateway/commit/df9fe8cc451142313385564bd2f6cc9eac1446ee) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Add Hive Loader that fetches persisted GraphQL documents from a Hive App Deployments
  
  Resolves app deployment manifest from Hive CDN, fetches every persisted document in that manifest, and returns them as a concatenated GraphQL operations string.
  
  The MCP plugin parses the string, registers tools from operations carrying `@mcpTool` directives.
  
  ```typescript
  import { createHiveLoader } from '@graphql-hive/plugin-mcp/loaders/hive';
  
  useMCP(ctx, {
    name: 'my-api',
    loader: createHiveLoader(ctx, {
      endpoint: 'https://cdn.graphql-hive.com/artifacts/v1/<target-id>',
      accessToken: '<cdn-access-token>',
      appDeployment: {
        appName: 'my-app',
        appVersion: '1.0.0',
      },
    }),
  });
  ```
  
  CDN failover with two endpoints - first is primary, second is fallback:
  
  ```typescript
  createHiveLoader(ctx, {
    endpoint: [
      'https://cdn.graphql-hive.com/artifacts/v1/<target-id>',
      'https://cdn-mirror.graphql-hive.com/artifacts/v1/<target-id>',
    ],
    accessToken: '<cdn-access-token>',
    appDeployment: { appName: 'my-app', appVersion: '1.0.0' },
  });
  ```
  
  `appDeployment` can be a per-request function for multi-tenant setups where deployment varies by request:
  
  ```typescript
  createHiveLoader(ctx, {
    endpoint: 'https://cdn.graphql-hive.com/artifacts/v1/<target-id>',
    accessToken: '<cdn-access-token>',
    appDeployment: ({ request }) => ({
      appName: request.headers.get('x-app-name'),
      appVersion: request.headers.get('x-app-version'),
    }),
  });
  ```
  
  When `appDeployment` is a function, manifest and documents are fetched on every request. Plugin-level string cache still applies - identical responses reuse cached `ToolRegistry`.


- [#2408](https://github.com/graphql-hive/gateway/pull/2408) [`df9fe8c`](https://github.com/graphql-hive/gateway/commit/df9fe8cc451142313385564bd2f6cc9eac1446ee) Thanks [@enisdenjo](https://github.com/enisdenjo)! - Operations loader is now per-request instead of startup-time
  
  Previously `load()` was called once at startup and `onUpdate()` was called to push live changes. Now `load()` is called on every MCP request and `onUpdate` has been removed entirely.
  
  Before:
  
  ```typescript
  const loader: MCPOperationsLoader = {
    async load() {
      return fetchOperations();
    },
    onUpdate(callback) {
      const interval = setInterval(async () => {
        callback(await fetchOperations());
      }, 30_000);
      return () => clearInterval(interval);
    },
  };
  ```
  
  After:
  
  ```typescript
  const loader: MCPOperationsLoader = {
    async load({ request, serverContext }) {
      return fetchOperations();
    },
  };
  ```
  
  `load()` now receives `{ request, serverContext }` so the operations source can vary per request (e.g. driven by a request header for multi-tenant setups).
  
  Results are cached by the returned string: if `load()` returns the same source as a previous call the cached `ToolRegistry` is reused without rebuilding. The cache is cleared whenever the schema changes.
  
  If `load()` throws, the plugin logs the error and falls back to the static tool registry for that request.

### Patch Changes



- [#2408](https://github.com/graphql-hive/gateway/pull/2408) [`df9fe8c`](https://github.com/graphql-hive/gateway/commit/df9fe8cc451142313385564bd2f6cc9eac1446ee) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Added dependency [`@graphql-hive/core@0.21.1-alpha-20260604213042-0d6112116193a921a379bbc3b917702c29368479` ↗︎](https://www.npmjs.com/package/@graphql-hive/core/v/0.21.1) (to `dependencies`)
  - Added dependency [`@whatwg-node/promise-helpers@^1.3.2` ↗︎](https://www.npmjs.com/package/@whatwg-node/promise-helpers/v/1.3.2) (to `dependencies`)
  - Added dependency [`@whatwg-node/server@^0.11.0` ↗︎](https://www.npmjs.com/package/@whatwg-node/server/v/0.11.0) (to `dependencies`)

## 0.1.2
### Patch Changes

- Updated dependencies [[`2337cb9`](https://github.com/graphql-hive/gateway/commit/2337cb917efd72626c319d952f7713bf3da676d6)]:
  - @graphql-hive/logger@1.1.1

## 0.1.1
### Patch Changes



- [#2391](https://github.com/graphql-hive/gateway/pull/2391) [`952f37f`](https://github.com/graphql-hive/gateway/commit/952f37f76bb4c48c135a3ea38e1c9555278b59fa) Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  
  - Updated dependency [`graphql-yoga@^5.21.1` ↗︎](https://www.npmjs.com/package/graphql-yoga/v/5.21.1) (from `^5.21.0`, in `peerDependencies`)

## 0.1.0
### Minor Changes



- [#1932](https://github.com/graphql-hive/gateway/pull/1932) [`9177415`](https://github.com/graphql-hive/gateway/commit/9177415b347d055450f4fdc7acae6b32f7c71539) Thanks [@adambenhassen](https://github.com/adambenhassen)! - New plugin that lets AI agents interact with your GraphQL API through [MCP](https://modelcontextprotocol.io/) (Model Context Protocol). Each GraphQL operation becomes a tool that agents can discover and call.
  
  ```sh
  npm i @graphql-hive/plugin-mcp
  ```
  
  ```ts
  import { defineConfig } from '@graphql-hive/gateway';
  import { type MCPConfig, useMCP } from '@graphql-hive/plugin-mcp';
  
  const mcp: MCPConfig = {
    name: 'my-api',
    path: '/mcp',
    tools: [
      {
        name: 'get_user',
        source: {
          type: 'inline',
          query: 'query GetUser($id: ID!) { user(id: $id) { name email } }',
        },
      },
    ],
  };
  
  export const gatewayConfig = defineConfig({
    plugins: (ctx) => [useMCP(ctx, mcp)],
  });
  ```
  
  Then start the gateway as usual. The MCP endpoint is available at `/mcp`.
  
  Tools can also be auto-registered from `.graphql` files using `@mcpTool` directives:
  
  ```graphql
  query GetWeather($location: String!) @mcpTool(name: "get_weather", description: "Current weather") {
    weather(location: $location) { temperature conditions }
  }
  ```
  
  **Features:**
  
  - **Tool sources** - inline queries, named operations from files, `@mcpTool` directives, or a user-provided `loader` for fetching operations from any external source (CDN, object store, persisted-documents service)
  - **Description providers** - dynamic tool/field descriptions via Langfuse or custom providers
  - **Input transforms** - field aliases, defaults, hidden fields, `@mcpHeader` for injecting from HTTP headers
  - **Output transforms** - `output.path` to extract nested data, `outputSchema` control
  - **Hooks** - `preprocess` (validation gates, arg injection) and `postprocess` (format results)
  - **Resources** - static docs (inline text or file) and parameterized resource templates with dynamic URI patterns
  
  See the [README](https://github.com/graphql-hive/gateway/blob/main/packages/plugins/mcp/README.md) for full documentation, and [`examples/`](https://github.com/graphql-hive/gateway/tree/main/packages/plugins/mcp/examples) for runnable demos.
