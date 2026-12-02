import { defineConfig } from '@graphql-hive/gateway';
import { unifiedGraphHandler } from '@graphql-hive/router-runtime';
import { fetch } from '@whatwg-node/fetch';

// `tuned-reuse-no-dedup` with `@whatwg-node/fetch` for subgraph requests, the gateway's fetch
// before undici's
export const gatewayConfig = defineConfig({
  fetchAPI: { fetch },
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
