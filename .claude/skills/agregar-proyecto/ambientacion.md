# Conversar la ambientación

El ambiente base pone la paleta, el terreno, el clima y la luz. Los objetos, los pingüinos y lo que hacen son propios del proyecto.

## 1. El ambiente base

| N.º | Ambiente     | Nombre en el código | Lo usa en la landing |
| --- | ------------ | ------------------- | -------------------- |
| 1   | Día          | `dia`               | EPLA                 |
| 2   | Hielo blanco | `hielo`             | ERP                  |
| 3   | Ventisca     | `ventisca`          | EVA                  |
| 4   | Atardecer    | `atardecer`         | SEIMA                |
| 5   | Noche        | `noche`             | Taskia               |

- **Secundario:** muestra las 5 capturas (`tests/capturas/computadora/lamina-*.png`), recomienda una según el tema y que Sebastián elija del 1 al 5. Se puede repetir; avisa si el vecino en el cine ya usa el mismo.
- **Principal que reemplaza a otro:** toma el ambiente libre. No se elige.
- **De principal a secundario:** conserva el suyo.

Un sexto ambiente, o cambiar uno que existe, es una tarea aparte que Sebastián debe pedir.

## 2. Preguntas

Primero di en una frase qué entendiste: qué hace, para quién y qué acción lo representa. Después, en dos tandas y sin repetir lo que ya sabes:

1. ¿Qué debe sentir quien lo visita? Calma, energía, juego, precisión u otra cosa. ¿Cuánto movimiento? Casi quieto, ligero o vivo.
2. ¿Qué objetos o momentos lo representan? ¿Qué no quieres ver?

## 3. Propuesta

Presenta 2 o 3 opciones **distintas de verdad**: que cambie la idea, no el color de una caja. Cada una dice:

- **Orilla:** la escena junto al agua.
- **Pingüinos:** qué hacen y por qué.
- **Cine:** qué aparece alrededor del público.
- **Rastro:** lo que se repite sobre el hielo.
- **Ritmo:** cuánto se mueve.
- **Por qué encaja** con el proyecto.

Recomienda una. Avisa si se parece demasiado a una que ya existe: están en la sección 7 de cada documento de `docs/proyectos/`. Se pueden mezclar partes de varias.

## 4. Prueba y aprobación

1. Construye la elegida y muéstrala en `/lab/engine`, sin sumarla todavía al documento: `?scene=shore&project=<id>&ambient=<ambiente>` para la orilla y `?scene=cinema&project=<id>` para el cine. En computadora y en celular.
2. Ajusta hasta que Sebastián la apruebe **de forma expresa**. "Se ve bien, pero…" no es aprobar.
3. Anota lo elegido en la sección 7 del documento, y el motivo en su historial. En `docs/decisiones.md` solo va si cambia algo para todos los proyectos.

## Límites

- La aplicación es lo primero: la escena no la tapa ni le quita la atención.
- Todo se dibuja por código y con las paletas del sitio.
- Con menos movimiento la escena queda quieta y debe entenderse igual.
- Nada de logos ajenos.
