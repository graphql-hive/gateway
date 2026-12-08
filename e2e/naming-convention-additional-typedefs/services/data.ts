export const books = [
  {
    id: '1',
    title: 'The Great Gatsby',
    // camelCase JSON keys: Mesh naming-convention rewrites Connect
    // selection picks on both sides, so snake_case response fields would
    // not map after fieldNames: camelCase.
    authorId: '1',
  },
  {
    id: '2',
    title: 'To Kill a Mockingbird',
    authorId: '2',
  },
  {
    id: '3',
    title: '1984',
    authorId: '3',
  },
];

export const authors = [
  {
    id: '1',
    name: 'F. Scott Fitzgerald',
  },
  {
    id: '2',
    name: 'Harper Lee',
  },
  {
    id: '3',
    name: 'George Orwell',
  },
];
