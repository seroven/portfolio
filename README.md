# Portafolio Seroven

Portafolio web de Sebastián Rodríguez, desarrollador fullstack. Es un paisaje polar en pixel art, generado por código, donde los proyectos son lo principal.

**Qué tendrá:** una landing con portada, habilidades, proyectos destacados, experiencia y contacto; un cine con todos los proyectos; y una ficha por proyecto con el problema, las decisiones, el funcionamiento y el resultado. En español e inglés, para computadora y celular.

**Qué dirección sigue:** ser memorable y dar gusto mirarlo, sin dificultar que un reclutador encuentre lo que necesita.

**En qué punto está:** en construcción. El detalle está en [docs/estado.md](docs/estado.md).

**Tecnologías:** Astro, TypeScript, Three.js, CSS propio y Playwright. El resultado es un sitio estático.

## Requisitos

- Node 22.23.4 o superior (la versión exacta está en `.nvmrc`)
- npm, que viene con Node

## Cómo levantarlo

```sh
git clone https://github.com/seroven/portfolio.git
cd portfolio
npm ci
npm run dev
```

El sitio queda en http://localhost:4321.

Para ejecutar las pruebas hace falta descargar los navegadores una sola vez:

```sh
npx playwright install chromium firefox webkit
```

## Comandos

| Comando                | Qué hace                                                              |
| ---------------------- | --------------------------------------------------------------------- |
| `npm run dev`          | Levanta el sitio en modo desarrollo                                   |
| `npm run build`        | Compila el sitio en `dist/`                                           |
| `npm run preview`      | Muestra el sitio ya compilado                                         |
| `npm run check`        | Revisa los tipos y los documentos de proyecto                         |
| `npm run projects`     | Revisa los documentos de proyecto y dice qué falta                    |
| `npm run brief`        | Escribe lo que hay que pedirle al agente con el código de un proyecto |
| `npm run media`        | Revisa medidas, duración y peso de videos y capturas                  |
| `npm run stills`       | Rehace las imágenes de las escenas para quien no tiene 3D             |
| `npm run snapshots`    | Rehace las capturas con que se compara cada escena                    |
| `npm run previews`     | Rehace las imágenes que se ven al compartir un enlace                 |
| `npm run lint`         | Revisa el código con ESLint                                           |
| `npm run format`       | Da formato con Prettier                                               |
| `npm run format:check` | Comprueba el formato sin cambiar archivos                             |
| `npm test`             | Compila y prueba en Chrome, Android, Firefox e iPhone                 |

`npm test` usa el puerto 4321: cierra antes `npm run dev`.

## Estructura

| Carpeta                | Contenido                                            |
| ---------------------- | ---------------------------------------------------- |
| `src/pages`            | Páginas y rutas                                      |
| `src/components`       | Componentes de `base`, `landing`, `cinema` y `sheet` |
| `src/engine`           | Núcleo y elementos del motor 3D                      |
| `src/environments`     | Ambientes y escenas, con una carpeta por proyecto    |
| `src/seo`              | Lo que leen los buscadores y las vistas previas      |
| `src/transitions`      | Transiciones entre páginas                           |
| `src/content/projects` | Contenido, con una carpeta por proyecto              |
| `src/projects`         | Lee y valida ese contenido                           |
| `src/navigation`       | Barra, menú y volver arriba                          |
| `src/landing`          | Lo que mueve la landing al bajar, y sus láminas      |
| `src/cinema`           | La lista, la pantalla y la sala del cine             |
| `src/sheet`            | La orilla, los videos y las capturas de la ficha     |
| `src/cv`               | El CV en cada idioma                                 |
| `src/i18n`             | Textos de la interfaz por idioma                     |
| `src/styles`           | Estilos globales                                     |
| `src/fonts`            | Tipografías y sus licencias                          |
| `src/motion`           | La aparición al bajar                                |
| `public`               | Archivos que se publican sin procesar                |
| `docs/proyectos`       | Documento de cada proyecto                           |
| `docs/pautas`          | Lo que se pide al agente de cada código              |
| `docs/plantillas`      | Templates del documento de proyecto y de las pautas  |
| `scripts`              | Revisión de los documentos                           |
| `server`               | Entrega de los videos en Cloudflare                  |
| `tests`                | Pruebas de Playwright                                |

## Cómo agregar un proyecto

Cada proyecto tiene un documento en `docs/proyectos/`, una carpeta en `src/content/projects/` y otra en `src/environments/`. El documento se copia de [docs/plantillas/proyecto.md](docs/plantillas/proyecto.md), que explica cada campo, y se revisa así:

```sh
npm run projects -- --update
```

Llevarlo a la web todavía no está listo: falta el modelo de contenido.

## Documentos

- [Estado](docs/estado.md): dónde estamos y qué sigue
- [Historial](docs/historial.md): qué cambió y por qué
- [Decisiones](docs/decisiones.md): lo decidido y lo descartado
- [Diseño](docs/diseno.md): colores, tipografías, botones y movimiento
- [Motor 3D](docs/motor.md): cómo está hecho el paisaje y cómo sumar un ambiente
- [Arquitectura de un proyecto](docs/arquitectura.md): las partes de un sistema y cómo se dibujan
- [Estructura de la ficha](docs/estructura-proyecto.md): para qué sirve cada sección

## Volver a una versión anterior

1. En Cloudflare, abrir el proyecto `portfolio`, pestaña **Deployments**.
2. En la última versión que funcionaba, menú de tres puntos y **Rollback**. El sitio cambia en segundos.
3. Corregir en `staging` y publicar como siempre. La siguiente subida a `production` reemplaza a la versión recuperada, así que no conviene subir nada antes de corregir.

## Ramas

Se trabaja en `staging`. `production` solo recibe cambios ya probados desde `staging`: GitHub rechaza un commit que no tenga ahí todas sus revisiones en verde. Si cambia el nombre o la cantidad de revisiones en `.github/workflows/ci.yml`, hay que actualizar también la regla de la rama.
