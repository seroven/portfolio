// Crear el primer contexto enciende la tarjeta gráfica, y eso bloquea a quien
// lo pide. Aquí no hay página que se congele.
const lienzo = new OffscreenCanvas(1, 1);
const gl = lienzo.getContext('webgl2', { powerPreference: 'high-performance' });
gl?.getExtension('WEBGL_lose_context')?.loseContext();
postMessage(null);
