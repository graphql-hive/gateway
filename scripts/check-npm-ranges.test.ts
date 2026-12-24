import { expect, it } from 'vitest';
// @ts-expect-error scripts are plain javascript without types
import { findProblem } from './check-npm-ranges.mjs';

it.each([
  '1.2.3',
  '^1.2.3',
  '^16.9.0 || ^17.0.0',
  '*',
  'latest',
  'workspace:^',
  'npm:other-package',
  'npm:other-package@^1.2.3',
  'npm:@scope/other-package@1.2.3',
])('should accept "%s"', (range) => {
  expect(findProblem(range)).toBeNull();
});

it.each([
  'npm:1.2.3',
  'npm:^1.2.3',
  'npm:1',
  'npm:',
  'npm:other-package@npm:1.2.3',
  'patch:other-package@npm%3A1.2.3#~/.yarn/patches/other.patch',
  'portal:../other-package',
])('should reject "%s"', (range) => {
  expect(findProblem(range)).toEqual(expect.any(String));
});
