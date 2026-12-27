import { createHash } from 'node:crypto';
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Huella de cada script escrito dentro de una página. */
export function inlineHashes(pages: string[]) {
  const hashes = new Set<string>();
  for (const page of pages) {
    for (const [, attributes, code] of page.matchAll(
      /<script([^>]*)>([\s\S]*?)<\/script>/g,
    )) {
      // Los datos para buscadores no se ejecutan.
      if (!code || /\ssrc=|ld\+json/.test(attributes!)) continue;
      const hash = createHash('sha256').update(code).digest('base64');
      hashes.add(`'sha256-${hash}'`);
    }
  }
  return [...hashes].sort();
}

/** El contador de visitas, que Cloudflare agrega a las páginas al servirlas. */
const COUNTER = 'https://static.cloudflareinsights.com/beacon.min.js/';

/** Lo que acompaña a todas las páginas. Solo corre código del propio sitio. */
export const securityHeaders = (hashes: string[]) => ({
  'Content-Security-Policy': [
    "default-src 'self'",
    ['script-src', "'self'", COUNTER, ...hashes].join(' '),
    // Los lugares y colores de cada escena van en atributos `style`.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join('; '),
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
});

/** El archivo `_headers` de Cloudflare. */
export const headersFile = (hashes: string[]) =>
  [
    '/*',
    ...Object.entries(securityHeaders(hashes)).map(([k, v]) => `  ${k}: ${v}`),
    // Su nombre cambia con el contenido. Las páginas se consultan siempre.
    '/_astro/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
  ].join('\n');

const hashesIn = (folder: string) =>
  inlineHashes(
    globSync('**/*.html', { cwd: folder }).map((file) =>
      readFileSync(join(folder, file), 'utf8'),
    ),
  );

export const writeHeaders = (folder: string) =>
  writeFileSync(join(folder, '_headers'), headersFile(hashesIn(folder)));

/** Los mismos encabezados, para que las pruebas corran con ellos. */
export function previewHeaders(folder: string) {
  const headers: Record<string, string> = securityHeaders(hashesIn(folder));
  // En local no hay HTTPS.
  delete headers['Strict-Transport-Security'];
  return headers;
}
