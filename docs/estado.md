# Estado

Este documento se reemplaza, no se acumula. Lo que ya pasó está en [historial.md](historial.md).

**Actualizado:** 2026-12-25

## Dónde estamos

Fase 2, páginas y navegación. La base está lista: el repositorio compila y tiene pruebas, documentación, templates y documentos de los 7 proyectos, elección de idioma al cargar, navegación sin recargar y el [motor 3D](motor.md) con todas las escenas. Los [componentes](diseno.md#componentes) se ven en `/lab/components` y las escenas en `/lab/engine`. Los 7 proyectos ya están en su [formato de contenido](contenido.md), con lo pendiente marcado, y se ven en `/lab/content`. La [barra](diseno.md#barra) ya está en el sitio. La landing ya tiene su portada, sus habilidades y las láminas de proyectos. El [cine](contenido.md#el-cine) ya está en `/projects`. La [ficha](estructura-proyecto.md) también, con el [mapa](contenido.md#el-mapa-de-por-dentro) de "Por dentro". La experiencia y el [contacto](contenido.md#experiencia-y-contacto) cierran la landing. Las [transiciones](diseno.md#movimiento) ya unen todas las páginas. El sitio se adapta a [todos los tamaños](diseno.md#tamaños-de-pantalla).

## Qué sigue

1. Completar EPLA, con la respuesta de su agente, y seguir con los demás proyectos
2. Lo que falta de Idiomas, junto con los textos de cada proyecto
3. Preparar el despliegue

## Proyectos

Lo que ya se decidió está en "Definido" y no se vuelve a preguntar. Todos los textos son de referencia y se rehacen, proyecto por proyecto, en la fase de contenido. El detalle de cada uno sale con `npm run projects -- <id>`.

| Orden | Proyecto                        | Qué tiene                                             | Qué falta, además de videos, capturas e inglés                |
| ----- | ------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------- |
| 1     | [EPLA](proyectos/epla.md)       | Permiso, ambientación, textos, cifras y mapa          | Tecnología de la API, la base y el panel. **Es el que sigue** |
| 2     | [ERP](proyectos/erp.md)         | Permiso, ambientación, textos, cifras y mapa          | Confirmar las tecnologías                                     |
| 3     | [EVA](proyectos/eva.md)         | Todo: textos, cifras, mapa, videos, capturas e inglés | El visto bueno de Sebastián                                   |
| 4     | [SEIMA](proyectos/seima.md)     | Ambientación, enlace, textos y mapa                   | Tecnología de la app y confirmar el permiso                   |
| 5     | [Taskia](proyectos/taskia.md)   | Ambientación, textos, cifras y mapa                   | Fuente de las cifras y si lleva enlace                        |
| 6     | [Vocalis](proyectos/vocalis.md) | Escena, decisiones y mapa                             | Situación, problema, resultado, enlace y confirmar ambiente   |
| 7     | [Profy](proyectos/profy.md)     | Escena, decisiones, funciones y mapa                  | Lo mismo que Vocalis, y sus tecnologías                       |

## Pendiente de otras tareas

- Los textos en inglés de la portada y las habilidades ya están, pero falta que alguien con buen nivel los revise.
- Poner el correo en `CONTACT_EMAIL` para compilar: en local con un `.env` y, al preparar el despliegue, en su configuración.
- El CV: poner `es.pdf` y `en.pdf` en `src/cv` y el botón aparece solo. Puede llevar el teléfono; faltan los archivos finales.
- Para cerrar Idiomas faltan la traducción de los textos aprobados, el CV en inglés con su enlace, la revisión de alguien con buen inglés y comprobar que los textos largos no rompan las páginas reales.
- Probar `/lab` en un Android real y, si se consigue, en un iPhone. El WebKit de Playwright en Windows no reproduce video, así que esa parte no está comprobada en Safari.
- Con el dominio: probar la vista previa en LinkedIn y WhatsApp, y registrar el sitio en Google Search Console.
- Recorrer el sitio con un lector de pantalla real (NVDA en Windows, TalkBack en Android). Solo se revisó con axe y con pruebas de teclado y foco.
- Ver en un Android real el celular echado y el giro: se comprobó con tamaños simulados, sin las barras del navegador de verdad.
- Medir la fluidez en equipos reales. El Galaxy S24 Ultra sirve como equipo bueno; faltan un celular de gama media, un iPhone y una laptop de oficina. En una computadora potente va a 180 cuadros, y con el procesador frenado 4 veces, entre 52 y 180 según la escena. Sin tarjeta gráfica, entre 27 y 45 en tamaño de escritorio.
- Lighthouse en celular (meta: 85). Con Vulkan, lo más parecido a un Android: portada 88 y ficha 99. En Windows con DirectX, entre 65 y 78: Chrome detiene la página mientras compila los sombreadores. Repetirlo con el sitio publicado.
- Una vez, en el WebKit de las pruebas, el motor perdió su contexto WebGL al crearse (`autoReset`), al ir de una lámina al cine. No se repitió en 60 intentos. Por precaución, la tarjeta gráfica solo se enciende aparte en Chromium.
- El WebKit de las pruebas, en Windows, a veces salta de golpe a unos 19 GB en su proceso gráfico (`WebKitGPUProcess`) y deja sin memoria a la computadora. Entonces fallan o se cierran pruebas que no tienen que ver, también en Chrome. El sitio pide a la gráfica 13 MB como mucho, medido en 85 aperturas, así que no parece nuestro, pero no se vio en el momento exacto. Si vuelve a pasar, correr aparte el proyecto `iphone`. Falta confirmarlo en un iPhone real.
- Crear una escena tarda entre 60 y 210 ms en esa computadora. Ocurre antes de que empiece la transición, no a mitad; falta ver cuánto se nota en un celular.
- Una vez, en el WebKit de las pruebas, la escena de `/lab/projects/seima` no apareció en 15 segundos. No se repitió en 32 intentos ni pasó en las páginas del sitio; queda sin explicar.
- El gesto de volver de Safari trae su propia animación y ahí la nuestra no sale. No se pudo probar sin un iPhone.
- En la primera visita la escena tarda en aparecer: cerca de 1,5 segundos en Chrome y 3,5 en Firefox, en Windows. La página se puede usar mientras tanto. Falta medirlo en un Android real.
- Al preparar el despliegue, poner `DEPLOYMENT=production` en la compilación de producción: así falla con tecnologías "Por confirmar" (hoy hay 9). Falta decidir si también debe fallar con otros textos pendientes: hoy compila y los muestra marcados.
- EPLA (272 palabras) y ERP (253) superan las 250 de la ficha. Se corrige al rehacer sus textos.
- Decidir una etiqueta que diga que el sistema es privado, además de "Demostración con datos ficticios". Sirve para EVA, EPLA y ERP.
- Salvo EVA, las láminas tienen el marco vacío hasta que haya videos: basta ponerlos en `media/`. Las capturas de la ficha, igual. En `/lab/panels/5`, `/lab/cinema/7` y `/lab/sheet/full` se ven con videos de prueba, y en `/lab/sheet/media` y `/lab/sheet/names`, con varios.
- Confirmar las tecnologías principales de cada proyecto, tomadas del prototipo y del mapa. Faltan las de Vocalis y Profy.
- Los ambientes de Vocalis (noche) y Profy (atardecer) son los del prototipo y falta confirmarlos.
- Las capas de arquitectura de los 7 proyectos salen de lo que ya decía el mapa: falta comprobarlas en su código. El despliegue falta en EPLA, EVA, Vocalis y Profy; Taskia lo tiene, pero sin isla.
- El mapa del ERP cuenta cómo se desarrolla con agentes y no el sistema funcionando. Al completarlo se cambia por el sistema en uso, más una isla de despliegue con GitHub Actions; lo de los agentes pasa a las decisiones. Puede ajustarse con los datos reales.
- El mapa del ERP une dos islas sin que nadie camine entre ellas. Están en su `data.ts` (`connections`), pero no en su documento; falta decidir si el template las guarda.
- Antes de producción, borrar `/lab` y `public/lab` cuando las páginas reales tengan estas pruebas, y decidir si `/lab/engine` se conserva solo en desarrollo. No debe llegar a producción.

## Bloqueado

Nada por ahora.
