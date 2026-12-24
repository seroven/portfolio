import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

/** Las páginas de prueba no son parte del sitio. */
const archivos = globSync('src/{components,pages}/**/*.{astro,css}').filter(
  (ruta) => !/[\\/]lab[\\/]/.test(ruta),
);

const escritoAMano = [
  /#[\da-f]{3,8}\b/i,
  /\b(?:rgb|hsl|oklch)a?\(/,
  /font-size:\s*(?:clamp\(|min\(|max\()?[\d.]/,
  /\bfont:[^;]*\d(?:px|r?em|vw)/,
];

test('los componentes no escriben colores ni tamaños de letra a mano', () => {
  assert.ok(archivos.length > 5);
  const faltas = archivos.flatMap((ruta) => {
    const css = readFileSync(ruta, 'utf8').match(/<style[\s\S]*<\/style>/);
    const texto = ruta.endsWith('.css') ? readFileSync(ruta, 'utf8') : css?.[0];
    return (texto ?? '')
      .split('\n')
      .filter((linea) => escritoAMano.some((patron) => patron.test(linea)))
      .map((linea) => `${ruta}: ${linea.trim()}`);
  });
  assert.deepEqual(faltas, []);
});
