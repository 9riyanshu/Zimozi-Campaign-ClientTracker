import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const EXPECTED_PROJECT_ID = 'campaign-client-tracker-ac39c';
const EXPECTED_PUBLIC_DIR = 'dist';

function loadJson(relativePath) {
  return JSON.parse(readFileSync(join(root, relativePath), 'utf8'));
}

function flattenHeaders(hosting) {
  return (hosting.headers ?? []).flatMap((entry) =>
    (entry.headers ?? []).map((header) => ({
      source: entry.source,
      key: header.key,
      value: header.value,
    }))
  );
}

test('firebase.json exists', () => {
  assert.equal(existsSync(join(root, 'firebase.json')), true);
});

test('.firebaserc exists', () => {
  assert.equal(existsSync(join(root, '.firebaserc')), true);
});

test('Firebase project ID in .firebaserc is campaign-client-tracker-ac39c', () => {
  const rc = loadJson('.firebaserc');
  assert.equal(rc.projects?.default, EXPECTED_PROJECT_ID);
});

test('firebase.json hosting public directory is dist', () => {
  const config = loadJson('firebase.json');
  assert.equal(config.hosting?.public, EXPECTED_PUBLIC_DIR);
});

test('SPA rewrite sends unmatched routes to /index.html', () => {
  const config = loadJson('firebase.json');
  const rewrites = config.hosting?.rewrites ?? [];
  const spaRewrite = rewrites.find(
    (rule) => rule.destination === '/index.html' && (rule.source === '**' || rule.source === '/**')
  );
  assert.ok(spaRewrite, 'Expected a ** -> /index.html rewrite for client-side routes');
});

test('Cache-Control is configured for hashed assets and index.html', () => {
  const headers = flattenHeaders(loadJson('firebase.json').hosting);
  const assetCache = headers.find(
    (header) =>
      header.key.toLowerCase() === 'cache-control' &&
      String(header.source).includes('assets') &&
      /max-age=31536000/i.test(header.value) &&
      /immutable/i.test(header.value)
  );
  const htmlCache = headers.find(
    (header) =>
      header.key.toLowerCase() === 'cache-control' &&
      header.source === '**' &&
      /no-cache/i.test(header.value)
  );
  assert.ok(assetCache, 'Expected long-lived immutable cache for /assets/**');
  assert.ok(htmlCache, 'Expected no-cache for HTML/SPA routes so new releases are picked up');
});

test('Security headers include X-Content-Type-Options, Referrer-Policy, HSTS, and CSP', () => {
  const headers = flattenHeaders(loadJson('firebase.json').hosting);
  const keys = new Set(headers.map((header) => header.key.toLowerCase()));
  for (const required of [
    'x-content-type-options',
    'referrer-policy',
    'strict-transport-security',
    'content-security-policy',
  ]) {
    assert.equal(keys.has(required), true, `Missing security header: ${required}`);
  }
  const nosniff = headers.find((header) => header.key.toLowerCase() === 'x-content-type-options');
  const referrer = headers.find((header) => header.key.toLowerCase() === 'referrer-policy');
  const hsts = headers.find((header) => header.key.toLowerCase() === 'strict-transport-security');
  const csp = headers.find((header) => header.key.toLowerCase() === 'content-security-policy');
  assert.equal(nosniff.value, 'nosniff');
  assert.equal(referrer.value, 'strict-origin-when-cross-origin');
  assert.match(hsts.value, /max-age=\d+/);
  assert.match(csp.value, /fonts\.googleapis\.com/);
  assert.match(csp.value, /fonts\.gstatic\.com/);
  assert.match(csp.value, /\*\.googleapis\.com/);
  assert.match(csp.value, /firebaseapp\.com/);
});

test('index.html exists in the production build output when dist has been built', () => {
  const distIndex = join(root, EXPECTED_PUBLIC_DIR, 'index.html');
  if (!existsSync(join(root, EXPECTED_PUBLIC_DIR))) {
    assert.ok(
      true,
      'dist/ is not present yet; run npm run test:smoke (or npm run build) before emulator/header live checks'
    );
    return;
  }
  assert.equal(existsSync(distIndex), true, 'dist/index.html is missing after a production build');
});
