# Motor 3D

Cómo está hecho el paisaje y dónde tocar cada cosa. Los colores y el movimiento están en [diseno.md](diseno.md).

## Las piezas

| Carpeta                       | Qué hay                                                                                |
| ----------------------------- | -------------------------------------------------------------------------------------- |
| `src/engine/engine.ts`        | El ciclo: qué se dibuja, cuándo se detiene, toques y tamaño                            |
| `src/engine/core`             | Mundo, terreno, cámara, renderizador, materiales y paletas                             |
| `src/engine/shaders`          | Cómo se pinta cada superficie y el acabado en píxeles                                  |
| `src/engine/elements`         | Lo que puede aparecer en cualquier escena: pingüinos, foca, aves, ballena, faro, robot |
| `src/environments/base`       | Los 5 ambientes, uno por archivo                                                       |
| `src/environments/<proyecto>` | La escena de ese proyecto. Su mapa va en su [contenido](contenido.md)                  |
| `src/environments/cover`      | El iceberg del inicio, con una sala por archivo                                        |
| `src/environments/drill`      | La perforación del cierre                                                              |
| `src/environments/map`        | El mapa del sistema y las piezas que puede llevar una isla                             |

El ambiente y el proyecto no se conocen: `shore.ts` junta cualquiera de los dos. `cinema.ts` reúne las escenas de todos.

## Cómo se usa

```ts
const motor = obtenerMotor(); // null si no hay WebGL
const escena = motor?.agregar({ seccion, lienzo, definir });
```

- `define(view)` devuelve el mundo. Se llama al verse por primera vez y otra vez si cambia la [forma de la pantalla](diseno.md#tamaños-de-pantalla). La vista la trae en `narrow`, `landscape` y `inColumn`.
- `onDraw()` avisa después de cada cuadro. Con eso los textos de la portada viajan con la cámara (`src/landing/dive.ts`).
- `scene.create()` adelanta ese trabajo. `scene.paused` la detiene.
- `engine.remove(scene)` libera su memoria.
- `engine.paint()` dibuja en el momento; hace falta en `astro:after-swap`.
- Durante un cambio de página hay dos. Las escenas de la que se va, dentro de `[data-outgoing]`, se siguen dibujando y se sueltan al terminar. Por eso el código de una página busca sus elementos con `find` y `findAll` de `src/transitions/view.ts`, que la ignoran.
- Al esperar a la tarjeta gráfica, cada consulta va con un `clear` mínimo. Sin él, en WebKit y con la página quieta, el 3D tardaba 8 segundos en aparecer.
- `Cinema.zoomIn` y `Cover.goDirectly()` mueven la cámara en las transiciones.
- La portada y la perforación se recorren cambiando `goal`.
- `cinema.screen` dice dónde va el video y `mapInCss()` dónde van los carteles del mapa.

## La primera carga

Los sombreadores se compilan una vez por visita y en Windows tardan segundos. `Renderer.prepare()` los compila todos al empezar, sin detener la página, y nada se dibuja hasta que terminan. Mientras tanto se ve un fondo en CSS con los colores de la escena, de `src/environments/wait.ts`: cada página lo pone en su HTML. Después la escena entra con una transición corta.

Un sombreador nuevo va en `bodies`, en `materials.ts`, y queda incluido. Si se compila fuera de ahí, congela la página al aparecer; una prueba lo detecta.

## Agregar un ambiente

1. Crear su archivo en `src/environments/base`, con su `panel`, su `shore` y su `backdrop`, que da color a la espera.
2. Sumarlo a la lista de `src/environments/base/index.ts`.

Si usa colores nuevos, su paleta va en `src/engine/core/palettes.ts`.

## Agregar la escena de un proyecto

1. Crear `src/environments/<id>/scene.ts`, con `shore`, `trail` y `cinema`.
2. Sumarla a la lista de `src/environments/scenes.ts`.

El resto del proyecto está en [contenido.md](contenido.md).

Al terminar, `npm run stills` hace la imagen que se ve sin WebGL y `npm run snapshots`, la que usan las pruebas para notar un cambio en el dibujo. `npm run previews` hace la de compartir el enlace. Hay que mirarlas antes de subirlas.

## Verlo

`/lab/engine` muestra cada ambiente, escena y elemento por separado. Lo elegido queda en la dirección, para compartirlo. Por ejemplo: `/lab/engine?scene=shore&project=eva&ambient=ventisca`.

## Lo que no se debe cambiar sin querer

- **El orden en que se piden números al azar.** Cada mundo usa una semilla fija: si se agrega un elemento antes que otro, cambia el lugar de todos los que siguen.
- **El orden de los materiales** en `palettes.ts`: los sombreadores usan su posición.
