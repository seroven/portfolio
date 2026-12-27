# Contenido de los proyectos

Del documento de cada proyecto salen la lámina de la landing, el cine y la ficha.

## Dónde va cada cosa

| Archivo                             | Qué tiene                                           | Cómo se cambia                                |
| ----------------------------------- | --------------------------------------------------- | --------------------------------------------- |
| `docs/proyectos/<id>.md`            | Todo lo decidido, con su estado                     | A mano. **Es el que manda**                   |
| `src/content/projects/<id>/es.md`   | Los textos en español                               | No se edita: se escribe desde el documento    |
| `src/content/projects/<id>/en.md`   | Los textos en inglés                                | No se edita: se escribe desde el documento    |
| `src/content/projects/<id>/data.ts` | Lo que no se traduce, y dónde va cada isla del mapa | A mano, y debe coincidir con el documento     |
| `src/content/projects/<id>/media/`  | Videos y capturas                                   | Se copian ahí                                 |
| `src/environments/<id>/scene.ts`    | La orilla, el rastro y el acompañamiento del cine   | A mano. Sin ella, el proyecto va sin decorado |

## Corregir un texto

1. Cambiarlo en `docs/proyectos/<id>.md`.
2. Ejecutar `npm run projects -- --update`.

## La lámina de la landing

Sale sola para los proyectos de tipo principal, en su `order`. Usa la frase, el rol, las tecnologías, la primera decisión, las primeras cifras y todos los videos, que pasan solos en el orden de la ficha y sin controles.

## El mapa de "Por dentro"

Qué pieza lleva cada isla, y cómo sumar una, está en [arquitectura.md](arquitectura.md).

El pingüino de cada isla cuenta qué hace su pieza. Sus nombres están en `src/content/penguins.ts`, tres por pieza, y en cada visita le toca uno.

Las islas, las rutas y su lugar van en `data.ts`; los textos, en el documento. Una isla sin tecnología dice "Por confirmar".

Con cualquier texto, traducción, video o captura pendiente no se puede publicar: la compilación de producción se hace con `DEPLOYMENT=production` y falla diciendo qué falta. En `staging` se ve marcado.

## Experiencia y contacto

Los puestos y los estudios están en `src/content/experience.ts`; las redes, en `src/content/contact.ts`. Hay una capa de hielo dibujada por puesto: si se suma uno, hay que dibujar la suya y subir `STAGES` en `src/landing/stops.ts`.

El correo no se escribe en el repositorio: se copia `.env.example` como `.env` y se pone ahí. En la página solo se obtiene con el botón de copiar.

El CV son dos archivos, `src/cv/es.pdf` y `src/cv/en.pdf`, y se descarga el del idioma que se está viendo. Para actualizarlo basta reemplazarlos.

## El cine

Muestra todos los proyectos, 5 por página: primero los principales y después los secundarios, cada grupo en su `order`. Con 5 o menos no hay botones de página.

## Cambiar las habilidades

Están en `src/content/skills.ts`, un nivel del iceberg por área. Son las del CV, salvo Go. Los niveles son 5 porque el iceberg tiene 5 salas.

## Agregar un proyecto

Con Claude Code, la skill `agregar-proyecto` lleva todo el proceso, y también completa uno a medias. A mano:

1. Crear su documento desde la [plantilla](plantillas/proyecto.md).
2. Copiar un `data.ts` parecido y ajustarlo.
3. Ejecutar `npm run projects -- --update`.
4. Poner sus archivos en `media/`, sin tope de videos ni de capturas. La portada de un video es una imagen con su mismo nombre, en `.webp`. La landing y la ficha los pasan todos en ese orden; el cine muestra solo el primero del proyecto. Los que todavía no tienen archivo no se muestran.
5. Si tiene [escena](motor.md#agregar-la-escena-de-un-proyecto), sumarla.

El nombre de la carpeta es el id y va en la dirección.

## Pendientes y errores

- **Un campo vacío es un pendiente.** El sitio compila y lo marca a la vista con `ProjectText.astro`.
- **La compilación falla** si falta un campo o un archivo, si un texto supera su máximo, si dos principales repiten ambiente o si hay más de 5 principales. El mensaje dice qué proyecto y qué corregir.
- **`npm run check` falla** si `src/content` no coincide con el documento.
- **El total de palabras**, 250 o 350 si es principal, se revisa en el documento: avisa mientras los textos estén por afinar y falla cuando estén definidos.

## Idiomas

- **Textos de la interfaz:** en `src/i18n/es.ts` y `en.ts`, y se ponen con `<LocalText key="…" />`. Si falta una traducción, `npm run check` falla.
- **Textos de un proyecto:** con `<ProjectText />`. La compilación avisa cuántos faltan traducir en cada proyecto.
- **Atributos** (`alt`, `aria-label`, `title`): con `{...attribute('alt', { es, en })}`. Uno por elemento.
- **Título de la pestaña:** `<PageShell title={{ es, en }}>`, o un solo texto si es un nombre propio.
- **Nombres propios** fuera de esos componentes: con `translate="no"`. Una prueba recorre en inglés las páginas del sitio y falla si encuentra cualquier otro texto suelto. Las que tienen parámetros, como la ficha, hay que sumarlas cuando existan.

El cambio se prueba en `/lab/languages`.

En el código, las páginas usan `getProjects()` y el navegador, `DATA`. `/lab/content` arma un listado y las fichas solo con esto.
