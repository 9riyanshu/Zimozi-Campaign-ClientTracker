import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const EXPECTED_PUBLIC_DIR = 'dist';

test('production build succeeds and writes dist/index.html', () => {
  const firebaseJson = JSON.parse(readFileSync(join(root, 'firebase.json'), 'utf8'));
  const outputDir = firebaseJson.hosting?.public;
  assert.equal(outputDir, EXPECTED_PUBLIC_DIR, 'Hosting public directory must match the Vite build output');

  const result = spawnSync(
    process.execPath,
    [join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'build'],
    {
      cwd: root,
      encoding: 'utf8',
      env: process.env,
    }
  );

  if (result.status !== 0) {
    const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
    assert.fail(`Production build failed:\n${output}`);
  }

  const resolvedOutput = join(root, outputDir);
  assert.equal(existsSync(resolvedOutput), true, `Expected build output directory ${outputDir} to exist`);
  assert.equal(
    existsSync(join(resolvedOutput, 'index.html')),
    true,
    `Expected ${outputDir}/index.html to exist after npm run build`
  );
});
