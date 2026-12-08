import {
  createRenameFieldTransform,
  createRenameTypeTransform,
  defineConfig,
  loadGraphQLHTTPSubgraph,
} from '@graphql-mesh/compose-cli';

export const composeConfig = defineConfig({
  subgraphs: [
    {
      sourceHandler: loadGraphQLHTTPSubgraph('authors', {
        endpoint: `http://localhost:${4001}/graphql`,
      }),
    },
    {
      sourceHandler: loadGraphQLHTTPSubgraph('books', {
        endpoint: `http://localhost:${4002}/graphql`,
      }),
      transforms: [
        createRenameFieldTransform(({ fieldName, typeName }) =>
          typeName === 'Query' && fieldName === 'authorWithBooks'
            ? 'author'
            : fieldName,
        ),
        createRenameTypeTransform(({ typeName }) =>
          typeName === 'AuthorWithBooks' ? 'Author' : typeName,
        ),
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
          coordinate: "Query.authors"
          args: "ids: $batch.authorId"
          valueKeyField: "id"
        )
    }
  `,
});

