const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.join(__dirname, '..', '..');
const lockfile = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'frontend', 'package-lock.json'), 'utf8')
);

function parseVersion(value) {
  return value.split('.').map((part) => Number.parseInt(part, 10));
}

function compareVersions(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const left = a[i] || 0;
    const right = b[i] || 0;
    if (left !== right) return left - right;
  }
  return 0;
}

function assertLockedAtLeast(name, fixedVersion) {
  const locked = lockfile.packages[`node_modules/${name}`];
  assert.ok(locked, `${name} must be present in frontend/package-lock.json`);

  assert.ok(
    compareVersions(parseVersion(locked.version), fixedVersion) >= 0,
    `expected locked ${name} >= ${fixedVersion.join('.')}, found ${locked.version}`
  );

  assert.equal(
    locked.resolved,
    `https://registry.npmjs.org/${name}/-/${name}-${locked.version}.tgz`,
    `locked ${name} must resolve to the matching registry tarball`
  );
}

test('cross-spawn is locked to a release with the GHSA-ghv9-86vm-4v8m fix', () => {
  assertLockedAtLeast('cross-spawn', [7, 1, 0]);
});

test('react-router is locked to a release with the GHSA-2rq8-3rm6-2w8f and GHSA-qhgm-jj2j-75wj fixes', () => {
  assertLockedAtLeast('react-router', [7, 18, 5]);

  const router = lockfile.packages['node_modules/react-router'];
  const routerDom = lockfile.packages['node_modules/react-router-dom'];
  assert.ok(routerDom, 'react-router-dom must be present in frontend/package-lock.json');

  assert.ok(
    compareVersions(parseVersion(routerDom.version), [7, 18, 5]) >= 0,
    `expected locked react-router-dom >= 7.18.5, found ${routerDom.version}`
  );

  assert.equal(
    routerDom.dependencies['react-router'],
    router.version,
    'react-router-dom must depend on the locked react-router version'
  );
});
