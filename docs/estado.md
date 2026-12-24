# Estado

Este documento se reemplaza, no se acumula. Lo que ya pasó está en [historial.md](historial.md).

**Actualizado:** 2026-12-24

## Dónde estamos

Fase 1, la base. El repositorio compila y tiene pruebas, documentación, templates y documentos de los 7 proyectos, elección de idioma al cargar y navegación sin recargar. La portada es provisional: solo muestra el nombre y una frase.

## Qué sigue

1. Motor 3D, estilos, modelo de contenido e idiomas

## Proyectos

Lo que ya se decidió está en "Definido" y no se vuelve a preguntar. Todos los textos son de referencia y se rehacen, proyecto por proyecto, en la fase de contenido. El detalle de cada uno sale con `npm run proyectos -- <id>`.

| Orden | Proyecto                        | Qué tiene                                           | Qué falta, además de videos, capturas e inglés                |
| ----- | ------------------------------- | --------------------------------------------------- | ------------------------------------------------------------- |
| 1     | [EPLA](proyectos/epla.md)       | Permiso, ambientación, textos, cifras y mapa        | Tecnología de la API, la base y el panel. **Es el que sigue** |
| 2     | [ERP](proyectos/erp.md)         | Permiso, ambientación, textos, cifras y mapa        | Confirmar las tecnologías                                     |
| 3     | [EVA](proyectos/eva.md)         | Permiso, ambientación, decisiones, funciones y mapa | Rol, situación, problema y resultado                          |
| 4     | [SEIMA](proyectos/seima.md)     | Ambientación, enlace, textos y mapa                 | Tecnología de la app y confirmar el permiso                   |
| 5     | [Taskia](proyectos/taskia.md)   | Ambientación, textos, cifras y mapa                 | Fuente de las cifras y si lleva enlace                        |
| 6     | [Vocalis](proyectos/vocalis.md) | Escena, decisiones y mapa                           | Situación, problema, resultado, enlace y confirmar ambiente   |
| 7     | [Profy](proyectos/profy.md)     | Escena, decisiones, funciones y mapa                | Lo mismo que Vocalis, y sus tecnologías                       |

## Pendiente de otras tareas

- El botón de idioma se hace con la barra. Hasta entonces, el visitante no puede cambiarlo a mano.
- Probar `/lab` en un Android real y, si se consigue, en un iPhone. El WebKit de Playwright en Windows no reproduce video, así que esa parte no está comprobada en Safari.
- El borde de hielo entre la landing y la ficha no se probó: se hace en "Navegación: transiciones según el contexto".
- El mapa del ERP une dos islas sin que nadie camine entre ellas. Al hacer el modelo de contenido, decidir si el template guarda esas uniones.
- Borrar `/lab`, `src/lab` y `public/lab` cuando las páginas reales tengan estas pruebas. No debe llegar a producción.

## Bloqueado

Nada por ahora.
