import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { spawn } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const HOST = '127.0.0.1';
const PORT = 5005;
const BASE = `http://${HOST}:${PORT}`;

async function waitForServer(url, timeoutMs = 60000) {
  const start = Date.now();
  let lastError;
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url, { redirect: 'manual' });
      if (response.ok || response.status === 404) return;
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  throw lastError ?? new Error(`Timed out waiting for ${url}`);
}

function startEmulator() {
  const child = spawn('firebase', ['emulators:start', '--only', 'hosting'], {
    cwd: root,
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, CI: '1' },
  });
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  let output = '';
  child.stdout.on('data', (chunk) => {
    output += chunk;
  });
  child.stderr.on('data', (chunk) => {
    output += chunk;
  });
  return {
    child,
    getOutput: () => output,
    stop: () =>
      new Promise((resolve) => {
        const done = () => resolve();
        child.once('exit', done);
        if (process.platform === 'win32') {
          spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
        } else {
          child.kill('SIGTERM');
        }
        setTimeout(() => {
          try {
            child.kill('SIGKILL');
          } catch {
            // already exited
          }
        }, 4000);
      }),
  };
}

test('Firebase Hosting emulator serves homepage, SPA deep links, and hashed assets', async (t) => {
  assert.equal(existsSync(join(root, 'dist', 'index.html')), true, 'Run npm run build before the emulator test');

  const indexHtml = readFileSync(join(root, 'dist', 'index.html'), 'utf8');
  const assetMatch = indexHtml.match(/\/assets\/[A-Za-z0-9._-]+\.js/);
  assert.ok(assetMatch, 'Production index.html should reference a hashed /assets/*.js file');

  const emulator = startEmulator();
  t.after(async () => {
    await emulator.stop();
  });

  try {
    await waitForServer(`${BASE}/`);
  } catch (error) {
    assert.fail(`Hosting emulator did not start:\n${emulator.getOutput()}\n${error}`);
  }

  const home = await fetch(`${BASE}/`);
  assert.equal(home.status, 200);
  const homeBody = await home.text();
  assert.match(homeBody, /<div id="root">/);
  assert.match(homeBody, /Campaign & Client Tracker \| Zimozi/);

  const deepLink = await fetch(`${BASE}/campaigns/demo-campaign-id`);
  assert.equal(deepLink.status, 200, 'Deep links must rewrite to index.html instead of returning 404');
  const deepBody = await deepLink.text();
  assert.match(deepBody, /<div id="root">/);
  assert.equal(deepBody, homeBody, 'Deep-link rewrite should serve the same index.html as /');

  const nested = await fetch(`${BASE}/some/nested/path`);
  assert.equal(nested.status, 200);
  assert.equal(await nested.text(), homeBody);

  for (const path of ['/dashboard', '/clients', '/campaigns', '/deliverables', '/approvals']) {
    const response = await fetch(`${BASE}${path}`);
    assert.equal(response.status, 200, `${path} should be rewritten to index.html`);
    assert.equal(await response.text(), homeBody);
  }

  const asset = await fetch(`${BASE}${assetMatch[0]}`);
  assert.equal(asset.status, 200, `Hashed asset ${assetMatch[0]} should be served as a static file`);
  const assetType = asset.headers.get('content-type') ?? '';
  assert.match(assetType, /javascript/);
});
