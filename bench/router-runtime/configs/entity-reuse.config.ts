import { defineConfig } from '@graphql-hive/gateway';
import { unifiedGraphHandler } from '@graphql-hive/router-runtime';

// copies entities already in the response instead of fetching them again. Only planned by a
// `@graphql-hive/router-query-planner` that emits `entityReuse` on fetches, with older ones this
// is the same as `dedup`. Given to the handler, until `@graphql-mesh/fusion-runtime` passes the
// gateway's option to it
export const gatewayConfig = defineConfig({
  unifiedGraphHandler: (opts) =>
    unifiedGraphHandler({ ...opts, entityReuse: true }),
});
