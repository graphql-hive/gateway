import { defineConfig } from '@graphql-hive/gateway';
import { unifiedGraphHandler } from '@graphql-hive/router-runtime';

// `entity-reuse` and `no-dedup`
export const gatewayConfig = defineConfig({
  unifiedGraphHandler: (opts) =>
    unifiedGraphHandler({ ...opts, entityReuse: true }),
  transportEntries: {
    '*.http': {
      options: {
        deduplicateInflightRequests: false,
      },
    },
  },
});
