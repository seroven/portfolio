# Escribir la escena

Un archivo, `src/environments/<id>/scene.ts`, y una línea en `src/environments/scenes.ts`. Cumple `ProjectScene`, de `src/environments/types.ts`, que explica cada parte.

```ts
import { box, cylinder, mesh } from '../../engine/core/shapes';
import { lit } from '../../engine/core/materials';
import type { ProjectScene } from '../types';

export const faro: ProjectScene = {
  /** Qué pasa en la orilla, en una frase. */
  shore({ put, group, animate, penguin }) {
    // forma, material, x, y, z, giro
    put(box(4, 2, 2.5), lit('ice'), 0, 1, -1.5);

    const buoy = group(3, 0, 1.4);
    buoy.add(mesh(cylinder(0.5, 0.6), lit('orange'), [0, 0.3, 0]));
    animate((t) => (buoy.position.y = Math.sin(t * 2) * 0.1));

    // x, y, z, tamaño, acción, hacia dónde mira
    penguin(2.2, 0, 0.6, 0.95, 'work', -2.3);
  },

  /** Lo que se repite a lo largo del hielo. */
  trail({ put, points, z }) {
    points.forEach((x) => put(box(1, 0.05, 0.4), lit('white'), x, 0.04, z));
  },

  /** Lo que acompaña al público del cine, a cada lado. */
  cinema({ group, animate, edge }) {
    const buoy = group(-edge, 0, 3.2);
    buoy.add(mesh(cylinder(0.5, 0.6), lit('orange'), [0, 0.3, 0]));
    animate((t) => (buoy.rotation.z = Math.sin(t) * 0.1));
  },
};
```

## Reglas

- **`lit` recibe luz y sombra; `flat`, no.** `flat` es para detalles y cosas que brillan. Los colores están en `src/engine/core/palettes.ts`.
- **Todo movimiento depende de `t`.** Nada de `Date.now()`, `Math.random()` ni acumular en cada cuadro: con `t` quieto la escena debe quedar igual, porque así se dibuja con menos movimiento y en las capturas.
- **En `t = 0` la escena debe entenderse.** Lo importante no puede estar escondido ni a medio camino.
- **No crees materiales ni sombreadores nuevos.** Se compilan al cargar; uno suelto congela la página.
- **Lo que se repite se hace con pocas piezas.** Compara con las demás escenas antes de sumar más.
- **El público del cine está al centro:** usa `edge` para quedar a los lados.
