# Portafolio Seroven

Portafolio web de Sebastián Rodríguez: un paisaje polar en pixel art donde los proyectos son lo principal. Debe ser memorable sin dificultar que un reclutador encuentre lo que necesita.

El plan vive en Notion, en el proyecto "Portafolio Seroven". `referencia/` es el prototipo aprobado y solo existe en local: se consulta para aspecto, animaciones y código del motor. En contenido, estructura y reglas manda Notion.

## Qué leer primero

1. [README.md](README.md): qué es, comandos y estructura.
2. [docs/estado.md](docs/estado.md): dónde estamos y qué sigue.
3. [docs/historial.md](docs/historial.md): solo lo más reciente.
4. El documento del proyecto que se va a tocar, en `docs/proyectos/`.

Según la tarea:

- [docs/decisiones.md](docs/decisiones.md): antes de proponer un cambio de rumbo. No volver a proponer lo descartado.
- [docs/diseno.md](docs/diseno.md): antes de tocar algo visual.
- [docs/motor.md](docs/motor.md): antes de tocar el motor, un ambiente o una escena.
- [docs/contenido.md](docs/contenido.md): antes de corregir un texto o agregar un proyecto. Los textos se cambian en su documento, no en `src/content`.
- [docs/arquitectura.md](docs/arquitectura.md): antes de tocar el mapa de "Por dentro" o describir la arquitectura de un proyecto.
- [docs/estructura-proyecto.md](docs/estructura-proyecto.md): antes de tocar una ficha.
- [docs/plantillas/proyecto.md](docs/plantillas/proyecto.md): antes de llenar un documento de proyecto. Si la ficha cambia, primero cambia la plantilla. `npm run projects -- <id>` dice qué le falta a cada uno.

## Reglas de código

- TypeScript estricto, sin `any`.
- Un componente por sección. Ningún archivo reúne varios proyectos: cada uno tiene su carpeta de contenido y su carpeta de ambiente.
- Todo nombre del código va en inglés: carpetas, archivos, componentes, variables, clases y direcciones. En español van los comentarios, los mensajes, los nombres de las pruebas y `docs/`, con los campos de sus documentos.
- Todo texto visible va en `src/i18n` o en el contenido del proyecto, siempre en los dos idiomas.
- El arte se dibuja por código. No se agregan imágenes, íconos ni emojis de terceros.
- Three.js se queda en su versión fija. Solo se sube después de comparar el resultado visual.
- Toda animación respeta a quien pidió menos movimiento.

## Al terminar una tarea

- Pasar `npm run lint`, `npm run format:check`, `npm run check` y `npm test`.
- Si el cambio es visual, verificarlo en el navegador, en computadora y celular, antes de darlo por terminado.
- Agregar la entrada en `docs/historial.md` y reemplazar lo que cambió en `docs/estado.md`.
- Si hubo una decisión, anotarla con su motivo en `docs/decisiones.md`.
- Cada dato vive en un solo documento; los demás lo enlazan.

## Reglas de Git

- Se trabaja en `staging`. `production` solo recibe cambios desde `staging`, ya probados y cuando Sebastián lo pide.
- Todo commit usa el formato `prefijo: descripción`.
- Prefijos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci` y `chore`.
- La descripción va en inglés, en imperativo y minúscula, corta y sin punto final. Ejemplo: `feat: add cinema pagination`.
- Un commit por cambio lógico. Si hay cambios de temas distintos, se separan.
- Antes del commit, revisar los cambios y comprobar que el proyecto compila.
- No subir claves, archivos `.env` ni datos reales de empresas. Las métricas que ya están en el CV sí se pueden publicar.
- No reescribir el historial ya subido ni forzar un push.
