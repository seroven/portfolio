---
name: agregar-proyecto
description: Agrega un proyecto al portafolio de principio a fin, o completa uno que ya existe (EPLA, FBS, EVA, SEIMA, Taskia, Seroven, Profy). Úsala cuando Sebastián quiera sumar, llenar, corregir o terminar un proyecto, preparar las pautas para el agente que tiene su código, o cambiar cuál es principal.
---

# Agregar un proyecto

Todas las fichas tienen la misma estructura. **Lo que cambia es el contenido y la ambientación**; nunca el orden de las secciones, los componentes, las medidas de los medios ni el núcleo del motor. Si el proyecto parece necesitar otra cosa, para y pregúntale a Sebastián.

El documento `docs/proyectos/<id>.md` manda: la web se construye desde él. Primero se cambia el documento y después el sitio.

## Reglas

- No inventes números, tecnologías, roles ni resultados. Lo que falta se queda en "Falta" y se ve marcado en el sitio.
- Una cifra sin fuente no se publica.
- El repositorio es público: nada de claves, direcciones internas, clientes, datos reales ni quién dio un permiso.
- Pregunta poco y de a pocas cosas. No repitas lo que ya está "Definido".
- La ambientación siempre se conversa y se aprueba. **Ese paso no se salta**, aunque Sebastián tenga prisa: ofrécele la más simple.
- Se trabaja en `staging`. A `production` solo pasa cuando él lo pide.

## Elegir el modo

- **El documento no existe:** proyecto nuevo. Sigue todos los pasos.
- **El documento existe:** completar. Ejecuta `npm run projects -- <id>` para ver lo pendiente y trabaja solo sobre eso. No se toca la ambientación de la landing; se proponen, si hace falta, los detalles de los pingüinos en el cine y en la ficha.

## Pasos

### 1. Tipo

Pregunta siempre si es principal o secundario, aunque parezca obvio.

- **Principal:** sale en la landing y en el cine. Máximo 5, uno por ambiente.
- **Secundario:** sale en el cine, con la misma ficha completa.

Si ya hay 5 principales, muestra la lista y que Sebastián elija cuál pasa a secundario. Puedes recomendar, no decidir. El nuevo toma el ambiente que queda libre. El que sale conserva su ficha, su ambiente y su lugar en el cine.

### 2. Documento

1. Copia `docs/plantillas/proyecto.md` a `docs/proyectos/<id>.md`. La plantilla explica cada campo.
2. Llena lo que ya se sepa por Sebastián o por Notion, con su estado.
3. Si es de una empresa o un cliente, confirma el permiso, qué se puede mostrar y qué no debe aparecer.
4. `npm run projects -- --update`.

### 3. Pautas para el agente que tiene el código

1. `npm run brief -- <id>` escribe `docs/pautas/<id>.md` solo con lo pendiente. Completa a mano lo que quede entre corchetes.
2. Sebastián se lo entrega al otro agente y te trae la respuesta. Guárdala en `respuestas/`, que Git ignora: puede traer algo que no deba publicarse.
3. `npm run brief -- <id> --answer respuestas/<id>.md`. Un texto largo se reescribe; no se corta.
4. Pasa la respuesta al documento como "Por afinar". Si contradice a Sebastián, pregúntale antes de elegir.

Sin acceso al código, haz las mismas preguntas a Sebastián.

### 4. Arquitectura

Sigue `docs/arquitectura.md`: ahí están las categorías, las piezas y cuándo se usa cada una.

1. Responde las seis capas del documento. "No tiene" lleva su motivo; lo que no se sabe queda en "Falta" y se pregunta. El despliegue también se responde siempre.
2. Asigna una pieza a **cada** cosa de esas capas, por lo que es y no por su tecnología.
3. Si alguna no tiene pieza que la represente, no uses la más parecida. Propón a Sebastián una pieza nueva, con su categoría, qué se vería, cómo se movería y a qué otro proyecto le serviría. Si tampoco cabe en una categoría, propón la categoría. **Nada de eso se dibuja sin su aprobación.**
4. Elige las islas, de 3 a 7, y los pasos. Cuentan qué pasa cuando alguien usa el sistema, no cómo se programa. Cada camino dibujado debe recorrerse en algún paso: si no, nunca se enciende. Muestra el mapa como una lista: categoría, pieza, nombre, tecnología y función. Di qué quedó sin isla y por qué.

### 5. Aprobación del contenido

Muéstrale los textos completos y lo que sigue pendiente. Lo que apruebe pasa a "Definido". Después escribe el inglés: se redacta, no se traduce palabra por palabra.

### 6. Videos y capturas

1. Propón qué grabar y decídanlo juntos. No hay tope: cada función lleva al menos una captura, y cada plataforma, los videos que aporten algo distinto. El orden importa: en la landing y en la ficha pasan solos, uno tras otro, y el cine muestra solo el primero. Empieza por el más fuerte. Suma sus campos al documento, con título en los dos idiomas.
2. Pídelos con las medidas, la pantalla y la acción que dice el documento, siempre con datos inventados. Los videos, de 15 segundos como mucho. Si el proyecto es de una empresa que se nombra en `procedencia`, la pantalla lleva ese mismo nombre, y `datos-ficticios` va en "sí" para que salga la nota.
3. Ponlos en `src/content/projects/<id>/media/`. Cada video lleva su portada: su primer cuadro, con el mismo nombre y en `.webp`.
4. `npm run media -- <id>` revisa medidas, duración, sonido y peso.
5. Míralos tú también, cuadro por cuadro si hace falta: el script no ve un nombre real ni una notificación.

Si un video pesa de más y `ffmpeg` está instalado:

```sh
ffmpeg -i original.mp4 -an -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -movflags +faststart video.mp4
```

### 7. Ambientación

Sigue [ambientacion.md](ambientacion.md).

### 8. Construir

1. Si se aprobó una pieza o una categoría, súmala primero, en su propio commit y con los tres nombres de su pingüino en los dos idiomas. Los lugares están en `docs/arquitectura.md`.
2. Copia un `data.ts` parecido y ajústalo al documento. El lugar de cada isla del mapa se ve en la ficha, en computadora y en celular.
3. Escribe `src/environments/<id>/scene.ts` con la opción aprobada. La base y las piezas disponibles están en [escena.md](escena.md).
4. `npm run projects -- --update` y `npm run check`.
5. Con el sitio compilado y servido, ejecuta `npm run stills` y `npm run previews`, cada uno con la dirección, y `npm run snapshots`. Mira las imágenes antes de subirlas.

### 9. Entregar

Recorre [lista.md](lista.md) y muestra a Sebastián capturas en computadora y celular.

## Ejemplo

[ejemplo.md](ejemplo.md) recorre un proyecto terminado, con enlaces a cada archivo.
