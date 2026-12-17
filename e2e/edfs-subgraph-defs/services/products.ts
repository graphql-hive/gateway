import { createServer } from 'node:http';
import { buildSubgraphSchema } from '@apollo/subgraph';
import { Opts } from '@internal/testing';
import { parse } from 'graphql';
import { createYoga } from 'graphql-yoga';

const port = Opts(process.argv).getServicePort('products');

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
            // Mesh v2 EDFS hydrates subscription payloads via entity resolve;
            // publish is a key stub, so invent fields from the id (same as Mesh e2e).
            __resolveReference: (ref: { id: string }) => ({
              id: ref.id,
              name: `Roomba X${ref.id}`,
              price: 100,
            }),
          },
          Mutation: {
            createProduct: (
              _parent: unknown,
              { name, price }: { name: string; price: number },
            ) => ({
              id: String(Math.floor(Math.random() * 1000)),
              name,
              price,
            }),
          },
        },
      },
    ]),
  }),
).listen(port, () => {
  console.log(`Products subgraph running on http://localhost:${port}/graphql`);
});
