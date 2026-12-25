import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

/** Las páginas de prueba no son parte del sitio. */
const files = globSync('src/{components,pages}/**/*.{astro,css}').filter(
  (route) => !/[\\/]lab[\\/]/.test(route),
);

const handWritten = [
  /#[\da-f]{3,8}\b/i,
  /\b(?:rgb|hsl|oklch)a?\(/,
  /font-size:\s*(?:clamp\(|min\(|max\()?[\d.]/,
  /\bfont:[^;]*\d(?:px|r?em|vw)/,
];

test('los componentes no escriben colores ni tamaños de letra a mano', () => {
  assert.ok(files.length > 5);
  const faults = files.flatMap((route) => {
    const css = readFileSync(route, 'utf8').match(/<style[\s\S]*<\/style>/);
    const text = route.endsWith('.css')
      ? readFileSync(route, 'utf8')
      : css?.[0];
    return (text ?? '')
      .split('\n')
      .filter((line) => handWritten.some((regex) => regex.test(line)))
      .map((line) => `${route}: ${line.trim()}`);
  });
  assert.deepEqual(faults, []);
});
