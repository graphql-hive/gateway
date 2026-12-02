import { defineConfig } from '@graphql-hive/gateway';
import { unifiedGraphHandler } from '@graphql-hive/router-runtime';

// `tuned-no-dedup` with `entity-reuse`
export const gatewayConfig = defineConfig({
  unifiedGraphHandler: (opts) =>
    unifiedGraphHandler({ ...opts, entityReuse: true }),
  logging: 'error',
  transportEntries: {
    '*.http': {
      options: {
        deduplicateInflightRequests: false,
      },
    },
  },
});
