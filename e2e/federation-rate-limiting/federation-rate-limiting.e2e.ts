import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout } from 'timers/promises';
import { createExampleSetup, createTenv } from '@internal/e2e';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const {
  gateway,
  service: localService,
  composeWithApollo,
} = createTenv(__dirname);
const exampleSetup = createExampleSetup(__dirname);

const rateLimitMessage = 'Rate limit of "Query.users" exceeded for "anonymous"';

type RateLimitMode = 'config' | 'directive';

async function supergraphFor(mode: RateLimitMode) {
  if (mode === 'config') {
    // Shared federation example; limits come from gateway.config programmatic rules.
    return exampleSetup.supergraph();
  }
  // Local accounts subgraph carries `@rateLimit` + `@composeDirective`.
  const accounts = await localService('accounts');
  const [inventory, products, reviews] = await Promise.all([
    exampleSetup.service('inventory'),
    exampleSetup.service('products'),
    exampleSetup.service('reviews'),
  ]);
  return composeWithApollo({
    services: [accounts, inventory, products, reviews],
  }).then((composition) => composition.output);
}

describe.each(['config', 'directive'] as const)(
  'federation rate limiting (%s)',
  (mode) => {
    it('should rate limit with calmdown', async () => {
      const rateLimitTtl = 1_000;
      const { execute } = await gateway({
        supergraph: await supergraphFor(mode),
        env: {
          RATE_LIMIT_TTL: rateLimitTtl,
          RATE_LIMIT_MODE: mode,
        },
      });

      const query = /* GraphQL */ `
        {
          users {
            id
          }
        }
      `;

      for (let i = 0; i < 5; i++) {
        // first 5 requests should not be rate limited
        for (let j = 0; j < 5; j++) {
          await expect(execute({ query })).resolves.toEqual({
            data: {
              users: expect.any(Array),
            },
          });
        }

        // then 6th request should be rate limited
        await expect(execute({ query })).resolves.toEqual({
          errors: expect.arrayContaining([
            expect.objectContaining({
              message: rateLimitMessage,
            }),
          ]),
        });

        // wait until ttl passes
        const ttl = AbortSignal.timeout(rateLimitTtl);
        await new Promise<void>((resolve) => (ttl.onabort = () => resolve()));
      }
    });

    it('should rate limit under pressure', async () => {
      const rateLimitTtl = 1_000;
      const { execute } = await gateway({
        supergraph: await supergraphFor(mode),
        env: {
          RATE_LIMIT_TTL: rateLimitTtl,
          RATE_LIMIT_MODE: mode,
        },
      });

      const query = /* GraphQL */ `
        {
          users {
            id
          }
        }
      `;

      for (let i = 0; i < 5; i++) {
        if (i > 0) {
          // then 1st request should still be rate limited because we were spamming
          await expect(execute({ query })).resolves.toEqual({
            errors: expect.arrayContaining([
              expect.objectContaining({
                message: rateLimitMessage,
              }),
            ]),
          });

          await setTimeout(rateLimitTtl);
        }

        // (then) first 5 requests should not be rate limited
        for (let j = 0; j < 5; j++) {
          await expect(execute({ query })).resolves.toEqual({
            data: {
              users: expect.any(Array),
            },
          });
        }

        // then 6th request should be rate limited
        await expect(execute({ query })).resolves.toEqual({
          errors: expect.arrayContaining([
            expect.objectContaining({
              message: rateLimitMessage,
            }),
          ]),
        });

        // keep spamming until ttl passes
        const ttl = AbortSignal.timeout(rateLimitTtl);
        while (!ttl.aborted) {
          await execute({ query });
        }
      }
    });
  },
);
