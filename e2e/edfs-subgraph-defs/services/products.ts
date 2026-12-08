import { createServer } from 'node:http';
import { buildSubgraphSchema } from '@apollo/subgraph';
import { Opts } from '@internal/testing';
import { parse } from 'graphql';
import { createYoga } from 'graphql-yoga';

const port = Opts(process.argv).getServicePort('products');

type Product = {
  id: string;
  name: string;
  price: number;
};

// Mesh v2 EDFS entity-resolves subscription payloads via `__resolveReference`.
// Keep created products in memory so NATS events that only carry `{ id }` still
// resolve to the mutation's name/price (and seed id "60" for the direct publish test).
const products = new Map<string, Product>([
  ['60', { id: '60', name: 'Roomba X60', price: 100 }],
]);

createServer(
  createYoga({
    schema: buildSubgraphSchema([
      {
        typeDefs: parse(/* GraphQL */ `
          extend schema
            @link(
              url: "https://specs.apollo.dev/federation/v2.6"
              import: ["@key", "@composeDirective"]
            )
            @link(
              url: "https://specs.graphql-mesh.dev/pubsub/v0.1"
              import: ["@pubsubOperation", "@pubsubPublish"]
            )
            @composeDirective(name: "@pubsubOperation")
            @composeDirective(name: "@pubsubPublish")

          directive @pubsubOperation(
            pubsubTopic: String!
            filterBy: String
            result: String
          ) on FIELD_DEFINITION

          directive @pubsubPublish(pubsubTopic: String!) on FIELD_DEFINITION

          type Query {
            hello: String!
          }
          type Product @key(fields: "id") {
            id: ID!
            name: String!
            price: Float!
          }

          type Mutation {
            createProduct(name: String!, price: Float!): Product!
              @pubsubPublish(pubsubTopic: "new_product")
          }

          type Subscription {
            newProduct: Product! @pubsubOperation(pubsubTopic: "new_product")
          }
        `),
        resolvers: {
          Query: {
            hello: () => 'world',
          },
          Product: {
            __resolveReference: (ref: { id: string }) =>
              products.get(String(ref.id)) ?? null,
          },
          Mutation: {
            createProduct: (
              _parent: unknown,
              { name, price }: { name: string; price: number },
            ) => {
              const product: Product = {
                id: String(Math.floor(Math.random() * 1000)),
                name,
                price,
              };
              products.set(product.id, product);
              return product;
            },
          },
        },
      },
    ]),
  }),
).listen(port, () => {
  console.log(`Products subgraph running on http://localhost:${port}/graphql`);
});
