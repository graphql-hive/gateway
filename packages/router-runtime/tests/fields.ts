import type { ProjectionField } from '@graphql-hive/router-query-planner';

/** A nullable scalar field, `lists` list levels deep */
export function scalar(key: string, lists = 0): ProjectionField {
  return {
    key,
    kind: 'scalar',
    from: [key],
    nonNull: new Array(lists + 1).fill(false),
  };
}

/** A nullable object field of `type`, which is an object type or `possibleTypes` */
export function object(
  key: string,
  type: string | string[],
  fields: ProjectionField[],
  lists = 0,
): ProjectionField {
  return {
    ...scalar(key, lists),
    kind: 'object',
    selection:
      typeof type === 'string'
        ? { objectType: type, fields }
        : { possibleTypes: type, fields },
  };
}
