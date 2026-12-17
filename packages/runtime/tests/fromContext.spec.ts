import { buildSubgraphSchema } from '@apollo/subgraph';
import { createGatewayTester } from '@graphql-hive/gateway-testing';
import type { ExecutionResult } from '@graphql-tools/utils';
import { composeLocalSchemasWithApollo } from '@internal/testing';
import { parse } from 'graphql';
import { createYoga } from 'graphql-yoga';
import { expect, it } from 'vitest';

interface User {
  id: string;
  currency: string | null;
  txs: { id: string }[];
}

/**
 * Mesh / stitching runtime coverage for Federation `@context` / `@fromContext`.
 * The Hive Router equivalents live in
 * `packages/router-runtime/tests/context-gateway.spec.ts`.
 */
function buildUsersSubgraph(users: User[], codes: unknown[]) {
  return buildSubgraphSchema([
    {
      typeDefs: parse(/* GraphQL */ `
        extend schema
          @link(
            url: "https://specs.apollo.dev/federation/v2.8"
            import: ["@key", "@context", "@fromContext"]
          )

        type Query {
          users: [User]
        }

        type User @key(fields: "id") @context(name: "userContext") {
          id: ID!
          currency: String
          txs: [Transaction]
        }

        type Transaction @key(fields: "id") {
          id: ID!
          amount(
            code: String @fromContext(field: "$userContext { currency }")
          ): String
        }
      `),
      resolvers: {
        Query: {
          users: () => users,
        },
        Transaction: {
          __resolveReference: (ref: { id: string }) => ref,
          amount: (tx: { id: string }, { code }: { code?: string }) => {
            codes.push(code);
            return `${tx.id}-${code ?? 'none'}`;
          },
        },
      },
    },
  ]);
}

it('Mesh runtime resolves @fromContext arguments from the ancestor setting the context', async () => {
  const codes: unknown[] = [];
  const schema = buildUsersSubgraph(
    [
      { id: 'u1', currency: 'USD', txs: [{ id: 't1' }, { id: 't2' }] },
      { id: 'u2', currency: 'EUR', txs: [{ id: 't1' }] },
      { id: 'u3', currency: null, txs: [{ id: 't3' }] },
    ],
    codes,
  );
  const yoga = createYoga({ schema, maskedErrors: false });

  // Apollo composition stamps join contextArguments; Mesh stitch executes them.
  await using gw = createGatewayTester({
    supergraph: await composeLocalSchemasWithApollo([
      { name: 'users', schema, url: 'http://users/graphql' },
    ]),
    plugins: () => [
      {
        onFetch({ setFetchFn }) {
          setFetchFn(
            // @ts-expect-error native and whatwg-node fetch has conflicts
            yoga.fetch,
          );
        },
      },
    ],
  });

  const result = (await gw.execute({
    query: /* GraphQL */ `
      {
        users {
          txs {
            amount
          }
        }
      }
    `,
  })) as ExecutionResult;

  expect(result.errors).toBeUndefined();
  expect(result.data).toEqual({
    users: [
      { txs: [{ amount: 't1-USD' }, { amount: 't2-USD' }] },
      { txs: [{ amount: 't1-EUR' }] },
      { txs: [{ amount: 't3-none' }] },
    ],
  });
  // every group resolves its own entities, so t1 resolves once per currency
  expect(codes).toEqual(['USD', 'USD', 'EUR', null]);
});
