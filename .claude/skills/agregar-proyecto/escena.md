# Escribir la escena

Un archivo, `src/environments/<id>/scene.ts`, y una línea en `src/environments/scenes.ts`. Cumple `ProjectScene`, de `src/environments/types.ts`, que explica cada parte.

```ts
import { caja, cilindro, malla } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import type { EscenaProyecto } from '../tipos';

export const faro: EscenaProyecto = {
  /** Qué pasa en la orilla, en una frase. */
  orilla({ poner, agrupar, animar, pinguino }) {
    // forma, material, x, y, z, giro
    poner(caja(4, 2, 2.5), con('hielo'), 0, 1, -1.5);

    const boya = agrupar(3, 0, 1.4);
    boya.add(malla(cilindro(0.5, 0.6), con('naranja'), [0, 0.3, 0]));
    animar((t) => (boya.position.y = Math.sin(t * 2) * 0.1));

    // x, y, z, tamaño, acción, hacia dónde mira
    pinguino(2.2, 0, 0.6, 0.95, 'trabajar', -2.3);
  },

  /** Lo que se repite a lo largo del hielo. */
  rastro({ poner, puntos, z }) {
    puntos.forEach((x) => poner(caja(1, 0.05, 0.4), con('blanco'), x, 0.04, z));
  },

  /** Lo que acompaña al público del cine, a cada lado. */
  cine({ agrupar, animar, borde }) {
    const boya = agrupar(-borde, 0, 3.2);
    boya.add(malla(cilindro(0.5, 0.6), con('naranja'), [0, 0.3, 0]));
    animar((t) => (boya.rotation.z = Math.sin(t) * 0.1));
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
