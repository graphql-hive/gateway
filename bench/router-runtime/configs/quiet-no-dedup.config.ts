import { defineConfig } from '@graphql-hive/gateway';

// `no-dedup` logging only errors, like Hive Router with `LOG_LEVEL=error` in the federation
// gateway benchmarks, Yoga logs every request at info otherwise
export const gatewayConfig = defineConfig({
  logging: 'error',
  transportEntries: {
    '*.http': {
      options: {
        deduplicateInflightRequests: false,
      },
    },
  },
});
