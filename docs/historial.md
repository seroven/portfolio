# Historial

Cambios del portafolio por fecha: qué cambió, por qué y qué tocó. Lo más reciente va primero.

## 2026-12-24

- **Experiencia y contacto.** El cierre de la landing ya es la perforación: una capa de hielo por puesto, los estudios y la sala de radio, con el botón que copia el correo. Toca `Perforacion`, `Experiencia` y `Contacto` en `src/components/landing`, `src/landing/perforacion.ts`, `src/content/experiencia.ts` y `src/content/contacto.ts`.
- **Mapa del sistema.** "Por dentro" ya es el mapa 3D de cada proyecto: los pasos se recorren solos o se eligen, y al tocar una isla se lee qué hace. Sin 3D queda la lista. La compilación de producción falla si una isla no tiene tecnología. Toca `PorDentro.astro`, `src/ficha/mapa.ts`, `src/ambientes/mapa` y `src/proyectos/revision.ts`.
- **Dirección al volver atrás.** Si se vuelve mientras entra otra página, la dirección se corrige al poner la página y no al terminar de cargarla. Toca `src/transiciones/direccion.ts`.
- **Ficha.** `/projects/[id]` ya tiene su estructura fija, igual para los 7 proyectos, con la orilla detrás, las capturas que se amplían y una página 404. Toca `src/components/ficha` y `src/ficha`.
- **Cine.** `/projects` ya es el autocine con todos los proyectos: lista con páginas de 5, pantalla, mouse, teclado y gestos, y recuerda el proyecto al volver. Toca `src/cine`, `src/components/cine` y `src/ambientes/cine.ts`. Safari se cerraba al salir de una página que cabe entera en la pantalla: la raíz lleva `overflow-y: scroll` (`base.css`). Visto en el WebKit de las pruebas, falta un iPhone real.
- **Láminas de los proyectos principales.** Cinco láminas que salen del contenido, cada una con su ambiente; el nombre y la ventana viajan a la ficha. Suma el campo `tecnologias`. Toca `src/landing/laminas.ts`, `Lamina`, `Medios` y `src/transiciones/viaje.ts`.
- **Portada y habilidades.** La landing ya usa el motor 3D: el nombre sobre el iceberg y cinco niveles que se recorren al bajar. Toca `src/landing`, `src/components/landing`, `src/content/habilidades.ts` y la portada del motor.
- **Barra y navegación.** Están la barra con la bandera, el menú de celular, "Volver arriba" y el botón del CV, para llegar a todo desde cualquier página. El cine, las fichas y las secciones existen con contenido provisional. Toca `src/navegacion`, `src/components/navegacion` y `src/pages`.
- **Cambio de idioma.** Está la bandera en pixel art y cambia textos, atributos y título sin recargar ni mover la página, para que quien llegue del extranjero pueda elegir. Toca `src/i18n`, `src/components/base`, `Pagina.astro` y `/lab/languages`.
- **Modelo de contenido.** Los 7 proyectos pasaron de sus documentos a carpetas que el sitio valida, para agregar o corregir uno sin tocar páginas. Toca `src/content`, `src/proyectos`, `src/ambientes`, `scripts` y `/lab/content`.
- **Sistema visual.** Se pasaron colores, letras y piezas del prototipo a variables y componentes, para armar las páginas sin valores a mano. Toca `src/styles`, `src/components/base`, `src/fuentes`, `src/animaciones` y `/lab/components`.
- **Primera carga sin congelarse.** La página ya no se detiene mientras se preparan las escenas; hay un fondo de espera con sus colores y una entrada suave. Toca `src/motor`, `src/ambientes`, `src/lab` y las pruebas.
- **Dirección y página siempre iguales.** Se corrigió un caso en que volver atrás muy rápido las dejaba distintas. Toca `src/transiciones`, `src/components/base/Pagina.astro` y las pruebas.
- **Motor 3D.** Se pasó el motor del prototipo a módulos, con los 5 ambientes, las 7 escenas, el mapa, la portada y la perforación, para poder sumar ambientes y proyectos sin tocar el núcleo. Toca `src/motor`, `src/ambientes`, `src/lab` y las pruebas.
- **Documentos de los 7 proyectos.** Se crearon con lo ya decidido y con los textos del prototipo como referencia, para saber qué falta en cada uno. Toca `docs/proyectos` y `docs/plantillas/proyecto.md`.
- **Templates.** Se crearon el documento de proyecto y las pautas, con un script que los revisa, para que todos los proyectos tengan la misma estructura. Toca `docs/plantillas` y `scripts`.
- **Prueba técnica de transiciones.** Se comprobó que las transiciones funcionan con una dirección real por página, para fijar la arquitectura antes de construirlas. Toca `src/lab`, `src/pages/lab`, `src/components/base/Pagina.astro` y las pruebas.
- **Documentación.** Se escribieron el diseño, la estructura de la ficha, el estado y este historial, con capturas del prototipo, para que una sesión nueva entienda el proyecto leyendo solo el repositorio. Toca `docs/`, `CLAUDE.md` y `README.md`.
- **Idioma.** Se elige antes de mostrar la página, sin cambiar la ruta, para evitar el destello del otro idioma. Toca `src/i18n` y `src/components/base`.
- **Inicio del proyecto.** Se creó la base con Astro, TypeScript, Three.js, ESLint, Prettier y Playwright. Toca todo el repositorio.
