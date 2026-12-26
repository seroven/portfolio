# Arquitectura de un proyecto

Cómo se describe un sistema en su documento y cómo se dibuja en el mapa de "Por dentro". Vale igual para todos los proyectos.

El mapa muestra **el sistema funcionando**: por dónde entra la información, qué la procesa, dónde queda y cómo llega a quien la usa.

Hay una excepción: si lo valioso es cómo se construye, como en FBS, el mapa sigue el recorrido de un cambio, desde que se programa hasta que se publica.

## De la capa a la isla

1. **Capas.** El documento responde por las seis categorías, con su tecnología. Si una no existe, dice "No tiene: motivo". Lo que no se sabe queda en "Falta".
2. **Piezas.** A cada cosa de esas capas le toca una pieza de la tabla. Se elige por lo que es, nunca por su tecnología: una API es `api` en FastAPI o en Express. La tecnología va en el cartel.
3. **Islas.** De 3 a 7, las que hacen falta para entenderlo. `npm run projects` avisa si una categoría existe y no tiene isla: se suma, o se deja fuera a propósito.

## Categorías y piezas

| Pieza        | Categoría  | Cuándo se usa                                                      | Dibujo                        |
| ------------ | ---------- | ------------------------------------------------------------------ | ----------------------------- |
| `web`        | interfaz   | Una página o aplicación que se abre en el navegador                | Ventana de escritorio         |
| `mobile`     | interfaz   | Una aplicación de celular                                          | Teléfono                      |
| `form`       | interfaz   | Un formulario o constructor, cuando es el centro del producto      | Campos que encajan            |
| `mic`        | interfaz   | Una entrada por voz o sonido                                       | Micrófono en su tarima        |
| `lighthouse` | interfaz   | La entrada común a varias aplicaciones                             | Faro                          |
| `api`        | logica     | El servidor que recibe pedidos y aplica las reglas                 | Iglú con un engranaje         |
| `clock`      | logica     | Tareas programadas, plazos y procesos en segundo plano             | Reloj                         |
| `rules`      | logica     | Reglas o contexto escritos que otra pieza debe seguir              | Libros apilados               |
| `db`         | datos      | Una base de datos                                                  | Discos apilados               |
| `photos`     | datos      | Almacén de imágenes o archivos                                     | Fotos en la nieve             |
| `doc`        | datos      | Un documento que el sistema produce                                | Hoja con su sello             |
| `ai`         | ia         | Un modelo o un agente                                              | Robot                         |
| `chat`       | externos   | Un canal de mensajes, como WhatsApp                                | Globo de conversación         |
| `email`      | externos   | Correos y avisos                                                   | Sobre                         |
| `antenna`    | externos   | Otro sistema que se conecta, si ninguna pieza más precisa le sirve | Antena                        |
| `music`      | externos   | Un catálogo de música o sonido                                     | Parlante                      |
| `lyrics`     | externos   | Un servicio que entrega textos para seguir en pantalla             | Pantalla con letra            |
| `crane`      | despliegue | Cómo se publica y dónde corre: CI/CD, contenedores, alojamiento    | Grúa que sube y baja la carga |
| `gate`       | despliegue | Un control que aprueba o bloquea un cambio antes de unirlo         | Barrera con su caseta         |

## Si ninguna pieza sirve

No se fuerza la más parecida: se amplía el catálogo, y Sebastián aprueba la propuesta antes de dibujar.

- **Pieza nueva**, si encaja en una categoría. Por ejemplo, una cola de mensajes en `logic`. Vale la pena si es una parte real del sistema, se entiende sin conocer la tecnología y podría servirle a otro proyecto.
- **Categoría nueva**, solo si no responde a ninguna de las seis preguntas del documento. Obliga a responder por ella en todos los proyectos, así que es rara.

### Sumar una pieza

1. Su nombre, en su categoría, en `src/projects/architecture.ts`.
2. Su dibujo animado en `src/environments/map/pieces/<nombre>.ts`, y su línea en el `index.ts` de esa carpeta. Mide lo mismo que las demás: unas 4 unidades de ancho y 5 de alto.
3. Los tres nombres de su pingüino en `src/content/penguins.ts`: juegos de palabras con la pieza, en los dos idiomas.
4. Su fila en esta tabla, y su nombre en las opciones de `isla-n-pieza` de [la plantilla](plantillas/proyecto.md) y de [las pautas](plantillas/pautas.md).
5. `npm run check` y `npm run test:docs` dicen si falta alguno de esos lugares. El dibujo se mira en `/lab/engine`.

### Sumar una categoría

1. Su nombre, con al menos una pieza, en `src/projects/architecture.ts`.
2. Su texto `sheet.category.<name>` en `src/i18n`, en los dos idiomas.
3. Su campo `capa-<nombre>` en la plantilla y en las pautas.
4. Ese campo en los documentos de todos los proyectos: `npm run projects` falla hasta que estén.
