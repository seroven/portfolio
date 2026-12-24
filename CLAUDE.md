# Portafolio Seroven

El plan vive en Notion, en el proyecto "Portafolio Seroven". `referencia/` es el prototipo aprobado y solo existe en local: se consulta para aspecto, animaciones y código del motor. En contenido, estructura y reglas manda Notion.

Antes de proponer un cambio de rumbo, leer `docs/decisiones.md`.

## Reglas de Git

- Se trabaja en `staging`. `production` solo recibe cambios desde `staging`, ya probados y cuando Sebastián lo pide.
- Todo commit usa el formato `prefijo: descripción`.
- Prefijos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci` y `chore`.
- La descripción va en inglés, en imperativo y minúscula, corta y sin punto final. Ejemplo: `feat: add cinema pagination`.
- Un commit por cambio lógico. Si hay cambios de temas distintos, se separan.
- Antes del commit, revisar los cambios y comprobar que el proyecto compila.
- No subir claves, archivos `.env` ni datos reales de empresas. Las métricas que ya están en el CV sí se pueden publicar.
- No reescribir el historial ya subido ni forzar un push.
