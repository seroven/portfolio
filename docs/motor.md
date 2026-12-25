# Motor 3D

Cómo está hecho el paisaje y dónde tocar cada cosa. Los colores y el movimiento están en [diseno.md](diseno.md).

## Las piezas

| Carpeta                     | Qué hay                                                                                |
| --------------------------- | -------------------------------------------------------------------------------------- |
| `src/motor/motor.ts`        | El ciclo: qué se dibuja, cuándo se detiene, toques y tamaño                            |
| `src/motor/nucleo`          | Mundo, terreno, cámara, renderizador, materiales y paletas                             |
| `src/motor/sombreadores`    | Cómo se pinta cada superficie y el acabado en píxeles                                  |
| `src/motor/elementos`       | Lo que puede aparecer en cualquier escena: pingüinos, foca, aves, ballena, faro, robot |
| `src/ambientes/base`        | Los 5 ambientes, uno por archivo                                                       |
| `src/ambientes/<proyecto>`  | La escena de ese proyecto. Su mapa va en su [contenido](contenido.md)                  |
| `src/ambientes/portada`     | El iceberg del inicio, con una sala por archivo                                        |
| `src/ambientes/perforacion` | La perforación del cierre                                                              |
| `src/ambientes/mapa`        | El mapa del sistema y las piezas que puede llevar una isla                             |

El ambiente y el proyecto no se conocen: `orilla.ts` junta cualquiera de los dos. `cine.ts` reúne las escenas de todos.

## Cómo se usa

```ts
const motor = obtenerMotor(); // null si no hay WebGL
const escena = motor?.agregar({ seccion, lienzo, definir });
```

- `definir(vista)` devuelve el mundo. Se llama al verse por primera vez y otra vez si cambia la [forma de la pantalla](diseno.md#tamaños-de-pantalla). La vista la trae en `estrecha`, `echada` y `enColumna`.
- `alDibujar()` avisa después de cada cuadro. Con eso los textos de la portada viajan con la cámara (`src/landing/inmersion.ts`).
- `escena.crear()` adelanta ese trabajo. `escena.pausada` la detiene.
- `motor.quitar(escena)` libera su memoria.
- `motor.pintar()` dibuja en el momento; hace falta en `astro:after-swap`.
- Durante un cambio de página hay dos. Las escenas de la que se va, dentro de `[data-saliente]`, se siguen dibujando y se sueltan al terminar. Por eso el código de una página busca sus elementos con `buscar` y `buscarTodos` de `src/transiciones/vista.ts`, que la ignoran.
- Al esperar a la tarjeta gráfica, cada consulta va con un `clear` mínimo. Sin él, en WebKit y con la página quieta, el 3D tardaba 8 segundos en aparecer.
- `Cine.acercamiento` y `Portada.irDirecto()` mueven la cámara en las transiciones.
- La portada y la perforación se recorren cambiando `meta`.
- `cine.pantalla` dice dónde va el video y `mapaEnCss()` dónde van los carteles del mapa.

## La primera carga

Los sombreadores se compilan una vez por visita y en Windows tardan segundos. `Renderizador.preparar()` los compila todos al empezar, sin detener la página, y nada se dibuja hasta que terminan. Mientras tanto se ve un fondo en CSS con los colores de la escena, de `src/ambientes/espera.ts`: cada página lo pone en su HTML. Después la escena entra con una transición corta.

Un sombreador nuevo va en `cuerpos`, en `materiales.ts`, y queda incluido. Si se compila fuera de ahí, congela la página al aparecer; una prueba lo detecta.

## Agregar un ambiente

1. Crear su archivo en `src/ambientes/base`, con su `lamina`, su `orilla` y su `fondo`, que da color a la espera.
2. Sumarlo a la lista de `src/ambientes/base/index.ts`.

Si usa colores nuevos, su paleta va en `src/motor/nucleo/paletas.ts`.

## Agregar la escena de un proyecto

1. Crear `src/ambientes/<id>/escena.ts`, con `orilla`, `rastro` y `cine`.
2. Sumarla a la lista de `src/ambientes/escenas.ts`.

El resto del proyecto está en [contenido.md](contenido.md).

Al terminar, `npm run fijas` hace la imagen que se ve sin WebGL y `npm run capturas`, la que usan las pruebas para notar un cambio en el dibujo. `npm run vistas` hace la de compartir el enlace. Hay que mirarlas antes de subirlas.

## Verlo

`/lab/engine` muestra cada ambiente, escena y elemento por separado. Lo elegido queda en la dirección, para compartirlo. Por ejemplo: `/lab/engine?scene=shore&project=eva&ambient=ventisca`.

## Lo que no se debe cambiar sin querer

- **El orden en que se piden números al azar.** Cada mundo usa una semilla fija: si se agrega un elemento antes que otro, cambia el lugar de todos los que siguen.
- **El orden de los materiales** en `paletas.ts`: los sombreadores usan su posición.
