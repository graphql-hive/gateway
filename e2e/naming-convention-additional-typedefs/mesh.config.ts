import {
  createNamingConventionTransform,
  defineConfig,
} from '@graphql-mesh/compose-cli';
import { Opts } from '@internal/testing';
import { loadOpenAPISubgraph } from '@omnigraph/openapi';

const opts = Opts(process.argv);
const authorsPort = opts.getServicePort('authors');
const booksPort = opts.getServicePort('books');

export const composeConfig = defineConfig({
  subgraphs: [
    {
      sourceHandler: loadOpenAPISubgraph('authors', {
        source: `http://localhost:${authorsPort}/openapi.json`,
        endpoint: `http://localhost:${authorsPort}`,
        ignoreErrorResponses: true,
      }),
      transforms: [
        createNamingConventionTransform({
          fieldNames: 'camelCase',
          fieldArgumentNames: 'camelCase',
        }),
      ],
    },
    {
      sourceHandler: loadOpenAPISubgraph('books', {
        source: `http://localhost:${booksPort}/openapi.json`,
        endpoint: `http://localhost:${booksPort}`,
        ignoreErrorResponses: true,
      }),
      transforms: [
        createNamingConventionTransform({
          fieldNames: 'camelCase',
          fieldArgumentNames: 'camelCase',
        }),
      ],
    },
  ],
  additionalTypeDefs: /* GraphQL */ `
    extend schema
      @link(
        url: "https://specs.graphql-mesh.dev/core/v0.1"
        import: ["@resolveTo"]
      )

    extend type Book {
      author: Author
        @resolveTo(
          subgraph: "authors"
          coordinate: "Query.getAuthor"
          args: "authorId: $this.authorId"
        )
    }
  `,
});
