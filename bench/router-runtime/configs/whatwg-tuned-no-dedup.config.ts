import { defineConfig } from '@graphql-hive/gateway';
import { fetch } from '@whatwg-node/fetch';

// `tuned-no-dedup` with `@whatwg-node/fetch` for subgraph requests, the gateway's fetch before
// undici's
export const gatewayConfig = defineConfig({
  fetchAPI: { fetch },
  logging: 'error',
  transportEntries: {
    '*.http': {
      options: {
        deduplicateInflightRequests: false,
      },
    },
  },
});
