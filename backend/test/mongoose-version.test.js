const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const backendRoot = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(backendRoot, 'package.json'), 'utf8'));
const lockfile = JSON.parse(fs.readFileSync(path.join(backendRoot, 'package-lock.json'), 'utf8'));

const FIXED_VERSION = [9, 11, 4];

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

test('mongoose is locked to a release with the GHSA-8332-j7wj-wjw4 and GHSA-gg4r-jv3p-qx3c fixes', () => {
  const locked = lockfile.packages['node_modules/mongoose'];
  assert.ok(locked, 'mongoose must be present in package-lock.json');

  assert.ok(
    compareVersions(parseVersion(locked.version), FIXED_VERSION) >= 0,
    `expected locked mongoose >= 9.11.4, found ${locked.version}`
  );

  assert.equal(
    locked.resolved,
    `https://registry.npmjs.org/mongoose/-/mongoose-${locked.version}.tgz`,
    'locked mongoose must resolve to the matching registry tarball'
  );

  const declared = manifest.dependencies.mongoose.replace(/^[^\d]*/, '');
  assert.ok(
    compareVersions(parseVersion(declared), FIXED_VERSION) >= 0,
    `expected package.json mongoose range to start at >= 9.11.4, found ${manifest.dependencies.mongoose}`
  );
});
