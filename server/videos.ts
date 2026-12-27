/** El nombre del archivo cambia si cambia el video. */
const CACHE = 'public, max-age=31536000, immutable';

/** Primer y último byte pedidos, o `null` si no caben en el archivo. */
function boundsOf(range: string, size: number) {
  const [, start, end] = range.match(/^bytes=(\d*)-(\d*)$/) ?? [];
  // Varios trozos a la vez, u otra unidad: se puede responder con todo.
  if (!start && !end) return undefined;
  const from = start ? Number(start) : Math.max(0, size - Number(end));
  const to = start && end ? Math.min(Number(end), size - 1) : size - 1;
  if (start && end && Number(end) < from) return undefined;
  return from < size ? { from, to } : null;
}

/**
 * Entrega el trozo pedido de un video. Safari no reproduce sin eso, y los
 * archivos estáticos de Cloudflare siempre llegan enteros.
 */
export async function videoResponse(request: Request, file: Response) {
  if (file.status !== 200) return file;
  const headers = new Headers(file.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', CACHE);
  headers.set('X-Content-Type-Options', 'nosniff');

  const range = request.headers.get('Range');
  // Si guardó un trozo de otra versión, necesita el archivo entero.
  const saved = request.headers.get('If-Range');
  const same = !saved || saved === file.headers.get('ETag');
  if (request.method !== 'GET' || !range || !same) {
    return new Response(file.body, { headers });
  }

  const bytes = await file.arrayBuffer();
  const size = bytes.byteLength;
  const bounds = boundsOf(range, size);
  if (bounds === undefined) return new Response(bytes, { headers });
  headers.delete('Content-Length');
  if (!bounds) {
    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  const { from, to } = bounds;
  headers.set('Content-Range', `bytes ${from}-${to}/${size}`);
  return new Response(bytes.slice(from, to + 1), { status: 206, headers });
}
