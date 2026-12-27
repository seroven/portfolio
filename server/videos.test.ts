import assert from 'node:assert/strict';
import { test } from 'node:test';
import { videoResponse } from './videos.ts';

const ask = (headers: Record<string, string> = {}, method = 'GET') =>
  videoResponse(
    new Request('https://ejemplo.com/a.mp4', { method, headers }),
    new Response(method === 'HEAD' ? null : '0123456789', {
      headers: { ETag: '"uno"', 'Content-Type': 'video/mp4' },
    }),
  );

for (const [range, content, place] of [
  ['bytes=0-1', '01', 'bytes 0-1/10'],
  ['bytes=4-', '456789', 'bytes 4-9/10'],
  ['bytes=-3', '789', 'bytes 7-9/10'],
  ['bytes=-30', '0123456789', 'bytes 0-9/10'],
  ['bytes=8-50', '89', 'bytes 8-9/10'],
] as const) {
  test(`${range} entrega solo ese trozo`, async () => {
    const response = await ask({ Range: range });
    assert.equal(response.status, 206);
    assert.equal(response.headers.get('Content-Range'), place);
    assert.equal(response.headers.get('Content-Type'), 'video/mp4');
    assert.equal(await response.text(), content);
  });
}

test('sin un trozo que entienda, entrega el video entero', async () => {
  for (const headers of [
    {},
    { Range: 'bytes=0-1,4-5' },
    { Range: 'bytes=5-2' },
    { Range: 'bytes=-' },
    { Range: 'bytes=0-1', 'If-Range': '"otro"' },
  ] as Record<string, string>[]) {
    const response = await ask(headers);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Accept-Ranges'), 'bytes');
    assert.equal(await response.text(), '0123456789');
  }
});

test('un trozo que está fuera del video se rechaza', async () => {
  for (const range of ['bytes=10-', 'bytes=-0']) {
    const response = await ask({ Range: range });
    assert.equal(response.status, 416);
    assert.equal(response.headers.get('Content-Range'), 'bytes */10');
  }
});

test('lo que no es un video correcto pasa igual', async () => {
  const missing = new Response('no está', { status: 404 });
  const request = new Request('https://ejemplo.com/a.mp4');
  assert.equal(await videoResponse(request, missing), missing);
});
