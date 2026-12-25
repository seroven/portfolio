// Crear el primer contexto enciende la tarjeta gráfica, y eso bloquea a quien
// lo pide. Aquí no hay página que se congele.
const canvas = new OffscreenCanvas(1, 1);
const gl = canvas.getContext('webgl2', { powerPreference: 'high-performance' });
gl?.getExtension('WEBGL_lose_context')?.loseContext();
postMessage(null);
