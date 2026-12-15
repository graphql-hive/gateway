import { createPathsMatcher, getTsconfig } from 'get-tsconfig';
import { defineConfig } from 'vitest/config';
import { timeout as testTimeout } from './internal/e2e/src/timeout.mts';
import { isCI, usingHiveRouterRuntime } from './internal/env/src/index.ts';
import { isNotPlatform } from './internal/env/src/node.ts';

// Unit (and vitest-hosted e2e parents) must run without `yarn build`.
// By default Vite externalizes node_modules to native Node, so package exports
// pointing at unbuilt workspace dist/ break. Inline those importers/packages
// so the tsconfig-paths plugin below remaps them to src/.
const inline = [
  /@graphql-mesh\/.*/,
  // npm @graphql-tools/* (moved out of this workspace) import @graphql-hive/signal
  /@graphql-tools\/.*/,
  /@omnigraph\/.*/,
  /@graphql-hive\/core/,
  /@graphql-hive\/yoga/,
  // Yoga / tools depend on workspace logger + signal via package exports (dist/)
  /@graphql-hive\/logger/,
  /@graphql-hive\/signal/,
  /graphql-yoga/,
  /@whatwg-node\/server/,
  // npm @envelop/* imports @graphql-hive/logger via package exports (dist/)
  /@envelop\/.*/,
  // the audit runs its subgraphs with yoga, inline it so that yoga is inlined too
  /@graphql-hive\/federation-gateway-audit/,
];

// vite's native resolve.tsconfigPaths skips importers outside the project (like
// inlined node_modules), so we resolve tsconfig paths ourselves for every importer.
// same matcher as the e2e child processes use in internal/e2e/src/workspace-paths-hook.mts
const matchTsconfigPaths = createPathsMatcher(
  getTsconfig(import.meta.dirname)!,
)!;

export default defineConfig({
  plugins: [
    {
      name: 'tsconfig-paths',
      enforce: 'pre',
      async resolveId(id, importer) {
        for (const candidate of matchTsconfigPaths(id)) {
          // let vite resolve the candidate too because wildcard targets have no extension
          const resolved = await this.resolve(candidate, importer, {
            skipSelf: true,
          });
          if (resolved) return resolved;
        }
        return null;
      },
    },
  ],
  resolve: {
    alias: [
      // graphql 16 has no exports map, vite would pick the esm build from the `module`
      // field while node loads the cjs one for externalized deps. graphql 17 resolves
      // this path through its exports map using the conditions below
      { find: /^graphql$/, replacement: 'graphql/index.js' },
    ],
  },
  ssr: {
    resolve: {
      // node resolves graphql 17 through `module-sync` to its esm build, vite has to
      // pick the same build or there will be two graphql instances. vitest also passes
      // these conditions to node for externalized deps
      conditions: ['module-sync', 'node', 'development|production'],
    },
  },
  test: {
    server: { deps: { inline } },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['**/*.(test|spec).ts'],
          // localforage probes localStorage which warns on node 25+ without --localstorage-file
          execArgv: ['--no-experimental-webstorage'],
        },
      },
      {
        extends: true,
        test: {
          name: 'e2e',
          include: [
            '**/*.e2e.ts',
            ...(isCI() && isNotPlatform('linux')
              ? [
                  // TODO: containers are not starting on non-linux environments
                  '!**/e2e/auto-type-merging',
                  '!**/e2e/neo4j-example',
                  '!**/e2e/soap-demo',
                  '!**/e2e/mysql-employees',
                  '!**/e2e/opentelemetry',
                  '!**/e2e/graphos-polling',
                  '!**/e2e/distributed-subscriptions-webhooks',
                  '!**/e2e/edfs-gateway-defs',
                  '!**/e2e/edfs-subgraph-defs',
                  '!**/e2e/edfs-mesh-defs-with-entity-resolution',
                  '!**/e2e/edfs-additional-resolver-with-cursor',
                  '!**/e2e/subscriptions-type-merging',
                  // TODO: windows has issues with the shutdown process (idk what exactly)
                  '!**/e2e/graceful-shutdown',
                ]
              : []),
            ...(usingHiveRouterRuntime()
              ? [
                  // TODO: fix these tests with router runtime
                  '!**/e2e/js-config', // has additional resolvers
                  '!**/e2e/auto-type-merging', // has custom type merging (using @merge and @resolveTo)
                  '!**/e2e/distributed-subscriptions-webhooks', // has additional typedefs (using @resolveTo)
                  '!**/e2e/edfs-gateway-defs', // has additional typedefs (using @resolveTo)
                  '!**/e2e/federation-batching-plan', // uses stitching plan
                  '!**/e2e/extra-fields', // has additional typedefs
                  '!**/e2e/federation-mixed', // has transforms
                  '!**/e2e/hoist-and-prefix-transform', // has transforms
                  '!**/e2e/defer-transforms', // has transforms + subgraph defer forward
                  '!**/e2e/federation-subgraph-defer', // subgraph @defer forward (stitching-only)
                  '!**/e2e/raw-forward', // raw forward of subgraph responses (stitching-only)
                  '!**/e2e/interface-additional-resolvers', // has additional resolvers
                  '!**/e2e/naming-convention-additional-typedefs', // has additional typedefs and transforms
                  '!**/e2e/openapi-additional-resolvers', // has additional resolvers
                  '!**/e2e/programmatic-batching', // has additional resolvers and is specific to stitching
                  '!**/e2e/type-merging-batching', // has custom type merging (using @merge and @resolveTo)
                  '!**/e2e/openapi-javascript-wiki', // has additional resolvers
                  '!**/e2e/cloudflare-workers', // runs gateway in proxy mode
                  '!**/e2e/edfs-mesh-defs-with-entity-resolution', // entity resolution through additional resolvers subscriptions
                  '!**/e2e/typed-sdk', // nothing to do with the runtime
                ]
              : []),
          ],
          hookTimeout: testTimeout,
          testTimeout,
          retry: isCI() ? 3 : 0,
        },
      },
      {
        extends: true,
        test: {
          name: 'bench',
          hookTimeout: testTimeout,
          // benches run inside the test body and every bench takes benchConfig's warmup + time
          // (35s in ci), so the test needs way more than the e2e timeout. this just guards hangs
          testTimeout: 10 * 60 * 1000,
          benchmark: {
            // run the in-process federation comparison alongside the http benchmarks
            include: [
              'bench/federation/federation.bench.ts',
              'e2e/**/*.bench.ts',
            ],
          },
        },
      },
      {
        extends: true,
        test: {
          name: 'memtest',
          include: ['**/*.memtest.ts'],
          hookTimeout: testTimeout,
          testTimeout,
        },
      },
    ],
  },
});
