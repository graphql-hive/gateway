import { defineConfig } from '@graphql-hive/gateway';

const rateLimitMode = process.env['RATE_LIMIT_MODE'] || 'config';
const rateLimitTtl = parseInt(process.env['RATE_LIMIT_TTL'] || '');
if (isNaN(rateLimitTtl)) {
  throw new Error('RATE_LIMIT_TTL must be a number');
}

const rateLimitMessage = 'Rate limit of "Query.users" exceeded for "anonymous"';

export const gatewayConfig = defineConfig(
  rateLimitMode === 'directive'
    ? {
        // Plugin on; limits come from `@rateLimit` on the accounts subgraph.
        rateLimiting: true,
      }
    : {
        rateLimiting: {
          config: [
            {
              type: 'Query',
              field: 'users',
              max: 5,
              ttl: rateLimitTtl,
              identifier: 'anonymous',
              message: rateLimitMessage,
            },
          ],
        },
      },
);
