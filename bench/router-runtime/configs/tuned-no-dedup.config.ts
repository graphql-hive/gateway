import { defineConfig } from '@graphql-hive/gateway';

// `quiet-no-dedup` with a larger young generation, see `tuned-no-dedup.node-args`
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
