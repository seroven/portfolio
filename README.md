# Portafolio Seroven

Portafolio web de Sebastián Rodríguez, con ambiente polar en pixel art generado por código. Es un sitio estático hecho con Astro, TypeScript y Three.js.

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

Para ejecutar las pruebas hace falta descargar el navegador una sola vez:

```sh
npx playwright install chromium
```

## Comandos

| Comando                | Qué hace                                           |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | Levanta el sitio en modo desarrollo                |
| `npm run build`        | Compila el sitio en `dist/`                        |
| `npm run preview`      | Muestra el sitio ya compilado                      |
| `npm run check`        | Revisa los tipos                                   |
| `npm run lint`         | Revisa el código con ESLint                        |
| `npm run format`       | Da formato con Prettier                            |
| `npm run format:check` | Comprueba el formato sin cambiar archivos          |
| `npm test`             | Compila y prueba el sitio en computadora y celular |

`npm test` usa el puerto 4321: cierra antes `npm run dev`.

## Estructura

| Carpeta                 | Contenido                                          |
| ----------------------- | -------------------------------------------------- |
| `src/pages`             | Páginas y rutas                                    |
| `src/components`        | Componentes de `base`, `landing`, `cine` y `ficha` |
| `src/motor`             | Núcleo del motor 3D                                |
| `src/ambientes`         | Escenas, con una carpeta por proyecto              |
| `src/transiciones`      | Transiciones entre páginas                         |
| `src/content/proyectos` | Contenido, con una carpeta por proyecto            |
| `src/i18n`              | Textos de la interfaz por idioma                   |
| `src/styles`            | Estilos globales                                   |
| `public`                | Archivos que se publican sin procesar              |
| `docs/proyectos`        | Documento de cada proyecto                         |
| `docs/pautas`           | Lo que se pide al agente de cada código            |
| `tests`                 | Pruebas de Playwright                              |

## Ramas

Se trabaja en `staging`. `production` solo recibe cambios ya probados desde `staging`.
