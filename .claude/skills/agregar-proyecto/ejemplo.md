# Ejemplo: Profy

Un proyecto secundario, así que no tiene lámina en la landing. Le faltan datos y medios a propósito: así se ve uno a medio completar.

| Parte                        | Dónde                                  |
| ---------------------------- | -------------------------------------- |
| Lo decidido, con sus estados | `docs/proyectos/profy.md`              |
| Datos sin idioma y mapa      | `src/content/proyectos/profy/datos.ts` |
| Escena                       | `src/ambientes/profy/escena.ts`        |
| Cómo se ve                   | `/projects/profy` y `/projects`        |

## Cómo se llegó a su ambientación

**Lo que se entendió.** Profy convierte un formulario en una proforma lista para enviar. La acción que lo representa: entran datos sueltos y sale un documento.

**Ambiente.** Atardecer, el n.º 4.

**La idea elegida.** Una imprenta de papel. Se entiende sin leer nada, y cada parte cuenta un momento del producto:

- **Orilla:** entran bloques de colores por un lado y sale la hoja por el otro.
- **Pingüinos:** uno recibe la proforma y otro carga el papel.
- **Rastro:** el papel continuo.
- **Cine:** hojas que vuelan de una pila y un sello que golpea.

**Cómo se ve una propuesta que no sirve.** "Un pingüino con una computadora": vale para cualquier proyecto y no dice nada de este.

## Lo que falta

```sh
npm run proyectos -- profy   # qué campos están en "Falta" o "Por afinar"
npm run pautas -- profy      # el pedido para el agente que tiene su código
npm run medios -- profy      # qué videos y capturas faltan
```
