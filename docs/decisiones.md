# Decisiones

Cada decisión con su motivo. Lo más reciente va primero.

## 2026-12-24

- **El idioma no cambia la ruta.** Cada página tiene una sola dirección y no existe `/en`. La primera visita usa el idioma del navegador (español si está en español, inglés en cualquier otro caso); después manda lo que elija el visitante, guardado en `localStorage` con la clave `idioma`. Reemplaza la idea anterior de rutas separadas. A cambio, buscadores y vistas previas usan solo el español.
- **Los dos idiomas van en el HTML y se muestra uno.** Un script en línea fija `<html lang>` antes de que aparezca el contenido y el CSS oculta el otro idioma. Así no hay destello, el cambio no recarga la página y sin JavaScript se ve en español.
- **El idioma se cambia con una sola bandera en la barra.** Muestra el idioma activo (España o Estados Unidos), se dibuja por código en pixel art y lleva tooltip. Va a la derecha de Contacto y, en celular, junto a "Menú".
- **Las direcciones se escriben en inglés**, como `/projects/epla`. El público principal es del extranjero.
- **Los máximos de texto se definen solo en `docs/plantillas/proyecto.md`.** La validación los lee de ahí, para no mantener dos listas.
- **La ficha mantiene el tope de 250 palabras**, aunque la suma de los máximos por campo permita más. Los textos del prototipo que lo superan se recortan al rehacerlos.
- **`docs/proyectos/` manda sobre `src/content/proyectos/`.** Un script avisa si difieren.
- **La prueba técnica de transiciones va antes que los templates.** Es el mayor riesgo y puede cambiar la arquitectura.
- **Las métricas que ya están en el CV se pueden publicar.** Las capturas y los videos usan información ficticia.
- **TypeScript se queda en la versión 6.** `@astrojs/check` y `typescript-eslint` todavía no admiten la 7.
