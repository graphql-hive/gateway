import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import semver from 'semver';

// makes sure that npm can install the packages we publish. yarn and pnpm read "npm:1.2.3" as
// "version 1.2.3 from the npm registry", but for npm it's an alias to a package named "1.2.3"
// and the install fails with a 404. `yarn up <package>@npm:<version>` writes such ranges

/**
 * @param {string} range
 * @returns {string | null} the reason why npm cannot install the range
 */
export function findProblem(range) {
  if (range.startsWith('workspace:')) {
    // yarn replaces it with the version when packing
    return null;
  }
  if (range.startsWith('npm:')) {
    const alias = range.slice('npm:'.length);
    // the first character is skipped because of scoped packages
    const at = alias.indexOf('@', 1);
    const name = at === -1 ? alias : alias.slice(0, at);
    if (!name || semver.validRange(name) !== null) {
      return `npm looks for a package named "${name}", remove the "npm:" prefix`;
    }
    return at === -1 ? null : findProblem(alias.slice(at + 1));
  }
  if (semver.validRange(range) !== null || /^[a-z][a-z0-9-]*$/i.test(range)) {
    // version, range or a dist-tag
    return null;
  }
  return 'npm cannot install it from the registry';
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const { workspaces } = JSON.parse(
    readFileSync(path.join(root, 'package.json'), 'utf8'),
  );

  const problems = [];
  let published = 0;
  for (const file of globSync(
    workspaces.map((/** @type {string} */ w) => `${w}/package.json`),
    { cwd: root },
  ).sort()) {
    const packageJson = JSON.parse(readFileSync(path.join(root, file), 'utf8'));
    if (packageJson.private) continue;
    published++;
    // dev dependencies are not installed for the users
    for (const field of [
      'dependencies',
      'peerDependencies',
      'optionalDependencies',
    ]) {
      for (const [name, range] of Object.entries(packageJson[field] || {})) {
        const problem = findProblem(range);
        if (problem) {
          problems.push(`${file}: ${field} "${name}": "${range}" - ${problem}`);
        }
      }
    }
  }

  if (!published) {
    throw new Error('No published packages found');
  }
  if (problems.length) {
    console.error(
      `npm cannot install these dependencies of the published packages:\n${problems.join('\n')}`,
    );
    process.exit(1);
  }
  console.log(`npm can install the dependencies of ${published} packages`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
