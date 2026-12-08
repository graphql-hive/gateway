export const additionalTypeDefs = /* GraphQL */ `
  extend schema
    @link(
      url: "https://specs.graphql-mesh.dev/core/v0.1"
      import: ["@resolveTo"]
    )

  extend type Foo {
    bar: Bar
      @resolveTo(subgraph: "bar", coordinate: "Query.bar")
  }

  extend type Bar {
    foo: Foo
      @resolveTo(subgraph: "foo", coordinate: "Query.foo")
  }
`;
