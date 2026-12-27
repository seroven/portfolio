import assert from 'node:assert/strict';
import { test } from 'node:test';
import { headersFile, inlineHashes } from './headers.ts';

test('cada script en línea tiene su huella, sin repetir', () => {
  const page =
    '<script>a()</script><script type="module">b()</script>' +
    '<script src="/c.js"></script><script type="application/ld+json">{}</script>';
  assert.equal(inlineHashes([page, page]).length, 2);
});

test('el archivo respeta los límites de Cloudflare', () => {
  const text = headersFile(inlineHashes(['<script>a()</script>']));
  assert.ok(text.split('\n').every((line) => line.length < 2000));
  assert.match(text, /^\/\*\n {2}Content-Security-Policy: /);
  assert.doesNotMatch(text, /script-src[^;]*unsafe/);
});
