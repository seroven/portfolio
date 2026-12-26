# Seroven

## 1. Resumen

- **id** (Definido): seroven
- **nombre** (Definido): Seroven
- **tipo** (Definido; opciones: principal, secundario): secundario
- **orden** (Definido; número): 6
- **ambiente** (Por afinar; opciones: día, hielo blanco, ventisca, atardecer, noche): noche
- **plataforma** (Definido; opciones: web, móvil, web y móvil): web
- **situacion** (Definido; opciones: en producción, en beta, en desarrollo, retirado): en desarrollo
- **procedencia**
  - es (Definido): Personal
  - en (Definido): Personal
- **rol** (Definido; opciones: desarrollador fullstack, arquitecto y desarrollador fullstack, fundador y desarrollador fullstack): desarrollador fullstack
- **tecnologias** (Por afinar; de 1 a 4, separadas por comas): Astro, TypeScript, Three.js, Playwright

### Enlaces (de 0 a 3)

- **enlace-1-tipo** (Por afinar; opciones: web, android, ios, repositorio): repositorio
- **enlace-1-url** (Por afinar): https://github.com/seroven/portfolio

## 2. Permisos y límites

- **permiso** (Definido; opciones: no hace falta, concedido, pendiente): no hace falta
- **se-puede-mostrar** (Por afinar): todo el sitio, su código, el prototipo y el trabajo con la IA
- **no-debe-aparecer** (Por afinar): correo, teléfono, rutas del equipo de Sebastián ni datos de las empresas
- **datos-ficticios** (Por afinar; opciones: sí, no): no

## 3. Textos de la ficha

**Total de la ficha:** máx. 250 palabras por idioma, o 350 si es principal, sumando las secciones 3, 4 y 5.

- **frase** (máx. 90)
  - es (Por afinar): Este portafolio: un paisaje polar en pixel art, dibujado por código.
  - en (Por afinar): This portfolio: a polar landscape in pixel art, drawn with code.
- **problema** (máx. 220)
  - es (Por afinar): Muchos portafolios se olvidan, y los vistosos esconden lo importante. Quería uno memorable donde un reclutador encuentre rápido lo que busca.
  - en (Por afinar): Many portfolios are forgettable, and the flashy ones bury what matters. I wanted a memorable one where recruiters quickly find what they need.
- **resultado** (máx. 180)
  - es (Por afinar): Lo estás recorriendo. Siete proyectos comparten estructura, y el código es público.
  - en (Por afinar): You are exploring it. Seven projects share one structure, and the code is public.

### Lo que decidí (de 2 a 3)

- **decision-1-titulo** (máx. 35)
  - es (Por afinar): Pingüinos, y con motivo
  - en (Por afinar): Penguins, for a reason
- **decision-1-texto** (máx. 110)
  - es (Por afinar): Son mis favoritos. Pasan el invierno juntos, turnándose el calor: así se construye el buen software.
  - en (Por afinar): My favorites. They survive winter together, taking turns to keep warm: that is how good software gets built.

- **decision-2-titulo** (máx. 35)
  - es (Por afinar): Dirigir a la IA, no soltarla
  - en (Por afinar): Direct the AI, not let it loose
- **decision-2-texto** (máx. 110)
  - es (Por afinar): Yo decido y apruebo; ella programa con reglas, documentos y pruebas.
  - en (Por afinar): I decide and approve; it codes under rules, documents and tests.

- **decision-3-titulo** (máx. 35)
  - es (Por afinar): Una carpeta por proyecto
  - en (Por afinar): One folder per project
- **decision-3-texto** (máx. 110)
  - es (Por afinar): Sus textos y su escena viven aparte del motor: sumar uno no toca las páginas.
  - en (Por afinar): Its text and scene live apart from the engine: adding one never touches the pages.

### Cómo se usa (de 3 a 5; secundario, 3)

- **funcion-1-titulo** (máx. 30)
  - es (Por afinar): Recorrer los proyectos
  - en (Por afinar): Explore the projects
- **funcion-1-texto** (máx. 90)
  - es (Por afinar): Un cine los reúne; cada ficha muestra el problema, el uso y el mapa.
  - en (Por afinar): A cinema gathers them; each page shows the problem, the use and the map.

- **funcion-2-titulo** (máx. 30)
  - es (Por afinar): Del prototipo al sitio
  - en (Por afinar): From prototype to site
- **funcion-2-texto** (máx. 90)
  - es (Por afinar): Varios días de prototipo fijaron el aspecto antes de programar el sitio.
  - en (Por afinar): Days of prototyping settled the look before coding the site.

- **funcion-3-titulo** (máx. 30)
  - es (Por afinar): Sumar un proyecto
  - en (Por afinar): Add a project
- **funcion-3-texto** (máx. 90)
  - es (Por afinar): Una skill pregunta y llena un documento; de él salen los textos.
  - en (Por afinar): A skill asks questions and fills in a document that feeds the page.

## 4. Números

### Cifras (de 2 a 3, opcional)

- **numero-1-cifra**
  - es (Por afinar): +400
  - en (Por afinar): 400+
- **numero-1-texto** (máx. 50)
  - es (Por afinar): pruebas automáticas
  - en (Por afinar): automated tests
- **numero-1-fuente** (Por afinar): 351 de navegador y 54 de documentos, 26 de diciembre de 2026 (`playwright test --list --project=desktop` y `npm run test:docs`)

- **numero-2-cifra**
  - es (Por afinar): 0
  - en (Por afinar): 0
- **numero-2-texto** (máx. 50)
  - es (Por afinar): imágenes de terceros en el paisaje
  - en (Por afinar): third-party images in the landscape
- **numero-2-fuente** (Por afinar): docs/decisiones.md: el arte se genera por código y las nubes usan una textura propia

## 5. Mapa del sistema

### Capas

- **capa-interfaz** (Por afinar): Sitio estático en Astro y TypeScript, con un motor pixel art propio sobre Three.js
- **capa-logica** (Por afinar): Reglas para la IA en CLAUDE.md, guías en docs y la skill agregar-proyecto. No hay servidor
- **capa-datos** (Por afinar): Un documento en Markdown por proyecto, del que salen los textos del sitio. No hay base de datos
- **capa-ia** (Por afinar): Claude Code programa y documenta; Sebastián decide y aprueba
- **capa-externos** (Por afinar): No tiene: tipografías, escenas y videos salen del propio sitio
- **capa-despliegue** (Falta):

### Islas (de 3 a 7)

- **isla-1-id** (Por afinar): rul
- **isla-1-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): rules
- **isla-1-nombre** (máx. 20)
  - es (Por afinar): Reglas y skill
  - en (Por afinar): Rules and skill
- **isla-1-tecnologia** (máx. 28)
  - es (Por afinar): CLAUDE.md · Skill
  - en (Por afinar): CLAUDE.md · Skill
- **isla-1-funcion** (máx. 70)
  - es (Por afinar): Dicen cómo se trabaja.
  - en (Por afinar): They set how to work.

- **isla-2-id** (Por afinar): ia
- **isla-2-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): ai
- **isla-2-nombre** (máx. 20)
  - es (Por afinar): Agente
  - en (Por afinar): Agent
- **isla-2-tecnologia** (máx. 28)
  - es (Por afinar): Claude Code
  - en (Por afinar): Claude Code
- **isla-2-funcion** (máx. 70)
  - es (Por afinar): Construye lo que decido.
  - en (Por afinar): Builds what I decide.

- **isla-3-id** (Por afinar): doc
- **isla-3-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): doc
- **isla-3-nombre** (máx. 20)
  - es (Por afinar): Documento
  - en (Por afinar): Document
- **isla-3-tecnologia** (máx. 28)
  - es (Por afinar): Markdown
  - en (Por afinar): Markdown
- **isla-3-funcion** (máx. 70)
  - es (Por afinar): Guarda lo aprobado de un proyecto.
  - en (Por afinar): Holds what is approved for a project.

- **isla-4-id** (Por afinar): pru
- **isla-4-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): gate
- **isla-4-nombre** (máx. 20)
  - es (Por afinar): Pruebas
  - en (Por afinar): Tests
- **isla-4-tecnologia** (máx. 28)
  - es (Por afinar): Playwright
  - en (Por afinar): Playwright
- **isla-4-funcion** (máx. 70)
  - es (Por afinar): Revisan tamaños, idiomas y accesibilidad.
  - en (Por afinar): Check sizes, languages and accessibility.

- **isla-5-id** (Por afinar): des
- **isla-5-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): crane
- **isla-5-nombre** (máx. 20)
  - es (Por afinar): Despliegue
  - en (Por afinar): Deployment
- **isla-5-tecnologia** (máx. 28)
  - es (Falta):
  - en (Falta):
- **isla-5-funcion** (máx. 70)
  - es (Por afinar): Publica lo que ya se aprobó.
  - en (Por afinar): Publishes what has been approved.

- **isla-6-id** (Por afinar): web
- **isla-6-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): web
- **isla-6-nombre** (máx. 20)
  - es (Por afinar): Sitio
  - en (Por afinar): Site
- **isla-6-tecnologia** (máx. 28)
  - es (Por afinar): Astro · Three.js
  - en (Por afinar): Astro · Three.js
- **isla-6-funcion** (máx. 70)
  - es (Por afinar): El paisaje que estás recorriendo.
  - en (Por afinar): The landscape you are exploring.

### Pasos (de 3 a 4)

- **paso-1-texto** (máx. 50)
  - es (Por afinar): Una skill le dice a la IA qué preguntarme.
  - en (Por afinar): A skill tells the AI what to ask me.
- **paso-1-ruta** (Por afinar; ruta): rul > ia

- **paso-2-texto** (máx. 50)
  - es (Por afinar): Lo que respondo queda en un documento.
  - en (Por afinar): My answers go into a document.
- **paso-2-ruta** (Por afinar; ruta): ia > doc

- **paso-3-texto** (máx. 50)
  - es (Por afinar): Con él se construye, y las pruebas revisan.
  - en (Por afinar): It guides the build, and the tests check it.
- **paso-3-ruta** (Por afinar; ruta): doc > pru

- **paso-4-texto** (máx. 50)
  - es (Por afinar): Lo que apruebo se publica en el sitio.
  - en (Por afinar): What I approve is published on the site.
- **paso-4-ruta** (Por afinar; ruta): pru > des > web

## 6. Medios

### Videos (1 o más)

- **video-1-plataforma** (Por afinar; opciones: navegador, celular): navegador
- **video-1-pantalla** (Por afinar): Cine y ficha
- **video-1-accion** (Por afinar): se elige un proyecto en el cine, la cámara se acerca a la pantalla y se abre su ficha
- **video-1-medidas** (Por afinar): 1280 × 800
- **video-1-archivo** (Falta):
- **video-1-titulo** (máx. 22)
  - es (Por afinar): Del cine a la ficha
  - en (Por afinar): From cinema to page
- **video-1-alternativo**
  - es (Por afinar): Se elige un proyecto en el cine y la cámara entra en su ficha.
  - en (Por afinar): A project is picked in the cinema and the camera moves into its page.

### Capturas (3 o más)

- **captura-1-funcion** (Por afinar; opciones: 1, 2, 3, 4, 5): 1
- **captura-1-pantalla** (Por afinar): Cine
- **captura-1-accion** (Por afinar): la sala con la lista de proyectos
- **captura-1-medidas** (Por afinar): 1600 × 1000
- **captura-1-archivo** (Falta):
- **captura-1-titulo** (máx. 28)
  - es (Por afinar): El cine
  - en (Por afinar): The cinema
- **captura-1-alternativo**
  - es (Por afinar): Autocine sobre el hielo con la lista de proyectos.
  - en (Por afinar): Drive-in cinema on the ice with the list of projects.

- **captura-2-funcion** (Por afinar; opciones: 1, 2, 3, 4, 5): 2
- **captura-2-pantalla** (Por afinar): Prototipo
- **captura-2-accion** (Por afinar): el prototipo junto al sitio terminado
- **captura-2-medidas** (Por afinar): 1600 × 1000
- **captura-2-archivo** (Falta):
- **captura-2-titulo** (máx. 28)
  - es (Por afinar): Prototipo y sitio
  - en (Por afinar): Prototype and site
- **captura-2-alternativo**
  - es (Por afinar): La portada del prototipo junto a la del sitio.
  - en (Por afinar): The prototype cover next to the one on the site.

- **captura-3-funcion** (Por afinar; opciones: 1, 2, 3, 4, 5): 3
- **captura-3-pantalla** (Por afinar): Documento
- **captura-3-accion** (Por afinar): un documento de proyecto junto a su ficha
- **captura-3-medidas** (Por afinar): 1600 × 1000
- **captura-3-archivo** (Falta):
- **captura-3-titulo** (máx. 28)
  - es (Por afinar): Del documento a la ficha
  - en (Por afinar): From document to page
- **captura-3-alternativo**
  - es (Por afinar): Un documento de proyecto junto a la ficha que sale de él.
  - en (Por afinar): A project document next to the page it produces.

## 7. Animaciones propias

- **animacion-cine** (Falta):
- **animacion-orilla** (Falta):
- **animacion-suelo** (Falta):

## 8. Pendientes

- **Falta, Mapa del sistema:** `capa-despliegue`, `isla-5-tecnologia`
- **Falta, Medios:** `video-1-archivo`, `captura-1-archivo`, `captura-2-archivo`, `captura-3-archivo`
- **Falta, Animaciones propias:** `animacion-cine`, `animacion-orilla`, `animacion-suelo`
- **Por afinar, Resumen:** `ambiente`, `tecnologias`, `enlace-1-tipo`, `enlace-1-url`
- **Por afinar, Permisos y límites:** `se-puede-mostrar`, `no-debe-aparecer`, `datos-ficticios`
- **Por afinar, Textos de la ficha:** `frase`, `problema`, `resultado`, `decision-1-titulo`, `decision-1-texto`, `decision-2-titulo`, `decision-2-texto`, `decision-3-titulo`, `decision-3-texto`, `funcion-1-titulo`, `funcion-1-texto`, `funcion-2-titulo`, `funcion-2-texto`, `funcion-3-titulo`, `funcion-3-texto`
- **Por afinar, Números:** `numero-1-cifra`, `numero-1-texto`, `numero-1-fuente`, `numero-2-cifra`, `numero-2-texto`, `numero-2-fuente`
- **Por afinar, Mapa del sistema:** `capa-interfaz`, `capa-logica`, `capa-datos`, `capa-ia`, `capa-externos`, `isla-1-id`, `isla-1-pieza`, `isla-1-nombre`, `isla-1-tecnologia`, `isla-1-funcion`, `isla-2-id`, `isla-2-pieza`, `isla-2-nombre`, `isla-2-tecnologia`, `isla-2-funcion`, `isla-3-id`, `isla-3-pieza`, `isla-3-nombre`, `isla-3-tecnologia`, `isla-3-funcion`, `isla-4-id`, `isla-4-pieza`, `isla-4-nombre`, `isla-4-tecnologia`, `isla-4-funcion`, `isla-5-id`, `isla-5-pieza`, `isla-5-nombre`, `isla-5-funcion`, `isla-6-id`, `isla-6-pieza`, `isla-6-nombre`, `isla-6-tecnologia`, `isla-6-funcion`, `paso-1-texto`, `paso-1-ruta`, `paso-2-texto`, `paso-2-ruta`, `paso-3-texto`, `paso-3-ruta`, `paso-4-texto`, `paso-4-ruta`
- **Por afinar, Medios:** `video-1-plataforma`, `video-1-pantalla`, `video-1-accion`, `video-1-medidas`, `video-1-titulo`, `video-1-alternativo`, `captura-1-funcion`, `captura-1-pantalla`, `captura-1-accion`, `captura-1-medidas`, `captura-1-titulo`, `captura-1-alternativo`, `captura-2-funcion`, `captura-2-pantalla`, `captura-2-accion`, `captura-2-medidas`, `captura-2-titulo`, `captura-2-alternativo`, `captura-3-funcion`, `captura-3-pantalla`, `captura-3-accion`, `captura-3-medidas`, `captura-3-titulo`, `captura-3-alternativo`

## 9. Historial del documento

- 2026-12-26: se crea el documento, en el lugar de Vocalis, con lo que dijo Sebastián y lo comprobado en el repositorio
