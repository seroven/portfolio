# Seroven

## 1. Resumen

- **id** (Definido): seroven
- **nombre** (Definido): Seroven
- **tipo** (Definido; opciones: principal, secundario): secundario
- **orden** (Definido; número): 6
- **ambiente** (Definido; opciones: día, hielo blanco, ventisca, atardecer, noche): día
- **plataforma** (Definido; opciones: web, móvil, web y móvil): web
- **situacion** (Definido; opciones: en producción, en beta, en desarrollo, retirado): en producción
- **procedencia**
  - es (Definido): Personal
  - en (Definido): Personal
- **rol** (Definido; opciones: desarrollador fullstack, arquitecto y desarrollador fullstack, fundador y desarrollador fullstack): desarrollador fullstack
- **tecnologias** (Definido; de 1 a 4, separadas por comas): Astro, TypeScript, Three.js, Playwright

### Enlaces (de 0 a 3)

- **enlace-1-tipo** (Definido; opciones: web, android, ios, repositorio): web
- **enlace-1-url** (Definido): https://seroven.dev

- **enlace-2-tipo** (Definido; opciones: web, android, ios, repositorio): repositorio
- **enlace-2-url** (Definido): https://github.com/seroven/portfolio

## 2. Permisos y límites

- **permiso** (Definido; opciones: no hace falta, concedido, pendiente): no hace falta
- **se-puede-mostrar** (Definido): todo el sitio, su código, el prototipo y el trabajo con la IA
- **no-debe-aparecer** (Definido): correo, teléfono, rutas del equipo de Sebastián ni datos de las empresas
- **datos-ficticios** (Definido; opciones: sí, no): no

## 3. Textos de la ficha

**Total de la ficha:** máx. 250 palabras por idioma, o 350 si es principal, sumando las secciones 3, 4 y 5.

- **frase** (máx. 90)
  - es (Definido): Este portafolio: un paisaje polar en pixel art, dibujado por código.
  - en (Definido): This portfolio: a polar landscape in pixel art, drawn with code.
- **problema** (máx. 220)
  - es (Definido): Muchos portafolios se olvidan, y los vistosos esconden lo importante. Quería uno memorable donde un reclutador encuentre rápido lo que busca.
  - en (Definido): Many portfolios are forgettable, and the flashy ones bury what matters. I wanted a memorable one where recruiters quickly find what they need.
- **resultado** (máx. 180)
  - es (Definido): Lo estás recorriendo. Siete proyectos comparten estructura, y el código es público.
  - en (Definido): You are exploring it. Seven projects share one structure, and the code is public.

### Lo que decidí (de 2 a 3)

- **decision-1-titulo** (máx. 35)
  - es (Definido): Pingüinos, y con motivo
  - en (Definido): Penguins, for a reason
- **decision-1-texto** (máx. 110)
  - es (Definido): Son mis favoritos. Pasan el invierno juntos, turnándose el calor: así se construye el buen software.
  - en (Definido): My favorites. They survive winter together, taking turns to keep warm: that is how good software gets built.

- **decision-2-titulo** (máx. 35)
  - es (Definido): Dirigir a la IA, no soltarla
  - en (Definido): Direct the AI, not let it loose
- **decision-2-texto** (máx. 110)
  - es (Definido): Yo decido y apruebo; ella programa con reglas, documentos y pruebas.
  - en (Definido): I decide and approve; it codes under rules, documents and tests.

- **decision-3-titulo** (máx. 35)
  - es (Definido): Una carpeta por proyecto
  - en (Definido): One folder per project
- **decision-3-texto** (máx. 110)
  - es (Definido): Sus textos y su escena viven aparte del motor: sumar uno no toca las páginas.
  - en (Definido): Its text and scene live apart from the engine: adding one never touches the pages.

### Cómo se usa (de 3 a 5; secundario, 3)

- **funcion-1-titulo** (máx. 30)
  - es (Definido): Recorrer los proyectos
  - en (Definido): Explore the projects
- **funcion-1-texto** (máx. 90)
  - es (Definido): Un cine los reúne; cada ficha muestra el problema, el uso y el mapa.
  - en (Definido): A cinema gathers them; each page shows the problem, the use and the map.

- **funcion-2-titulo** (máx. 30)
  - es (Definido): Del prototipo al sitio
  - en (Definido): From prototype to site
- **funcion-2-texto** (máx. 90)
  - es (Definido): Varios días de prototipo fijaron el aspecto antes de programar el sitio.
  - en (Definido): Days of prototyping settled the look before coding the site.

- **funcion-3-titulo** (máx. 30)
  - es (Definido): Sumar un proyecto
  - en (Definido): Add a project
- **funcion-3-texto** (máx. 90)
  - es (Definido): Una skill pregunta y llena un documento; de él salen los textos.
  - en (Definido): A skill asks questions and fills in a document that feeds the page.

## 4. Números

### Cifras (de 2 a 3, opcional)

- **numero-1-cifra**
  - es (Definido): +400
  - en (Definido): 400+
- **numero-1-texto** (máx. 50)
  - es (Definido): pruebas automáticas
  - en (Definido): automated tests
- **numero-1-fuente** (Definido): 351 de navegador y 54 de documentos, 26 de diciembre de 2026 (`playwright test --list --project=desktop` y `npm run test:docs`)

- **numero-2-cifra**
  - es (Definido): 0
  - en (Definido): 0
- **numero-2-texto** (máx. 50)
  - es (Definido): imágenes de terceros en el paisaje
  - en (Definido): third-party images in the landscape
- **numero-2-fuente** (Definido): docs/decisiones.md: el arte se genera por código y las nubes usan una textura propia

## 5. Mapa del sistema

### Capas

- **capa-interfaz** (Definido): Sitio estático en Astro y TypeScript, con un motor pixel art propio sobre Three.js
- **capa-logica** (Definido): Reglas para la IA en CLAUDE.md, guías en docs y la skill agregar-proyecto. No hay servidor
- **capa-datos** (Definido): Un documento en Markdown por proyecto, del que salen los textos del sitio. No hay base de datos
- **capa-ia** (Definido): Claude Code programa y documenta; Sebastián decide y aprueba
- **capa-externos** (Definido): No tiene: tipografías, escenas y videos salen del propio sitio
- **capa-despliegue** (Definido): Cloudflare publica los archivos estáticos desde la rama production. Un código pequeño ahí entrega los videos por trozos

### Islas (de 3 a 7)

- **isla-1-id** (Definido): rul
- **isla-1-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): rules
- **isla-1-nombre** (máx. 20)
  - es (Definido): Reglas y skill
  - en (Definido): Rules and skill
- **isla-1-tecnologia** (máx. 28)
  - es (Definido): CLAUDE.md · Skill
  - en (Definido): CLAUDE.md · Skill
- **isla-1-funcion** (máx. 70)
  - es (Definido): Dicen cómo se trabaja.
  - en (Definido): They set how to work.

- **isla-2-id** (Definido): ia
- **isla-2-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): ai
- **isla-2-nombre** (máx. 20)
  - es (Definido): Agente
  - en (Definido): Agent
- **isla-2-tecnologia** (máx. 28)
  - es (Definido): Claude Code
  - en (Definido): Claude Code
- **isla-2-funcion** (máx. 70)
  - es (Definido): Construye lo que decido.
  - en (Definido): Builds what I decide.

- **isla-3-id** (Definido): doc
- **isla-3-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): doc
- **isla-3-nombre** (máx. 20)
  - es (Definido): Documento
  - en (Definido): Document
- **isla-3-tecnologia** (máx. 28)
  - es (Definido): Markdown
  - en (Definido): Markdown
- **isla-3-funcion** (máx. 70)
  - es (Definido): Guarda lo aprobado de un proyecto.
  - en (Definido): Holds what is approved for a project.

- **isla-4-id** (Definido): pru
- **isla-4-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): gate
- **isla-4-nombre** (máx. 20)
  - es (Definido): Pruebas
  - en (Definido): Tests
- **isla-4-tecnologia** (máx. 28)
  - es (Definido): Playwright
  - en (Definido): Playwright
- **isla-4-funcion** (máx. 70)
  - es (Definido): Revisan tamaños, idiomas y accesibilidad.
  - en (Definido): Check sizes, languages and accessibility.

- **isla-5-id** (Definido): des
- **isla-5-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): crane
- **isla-5-nombre** (máx. 20)
  - es (Definido): Despliegue
  - en (Definido): Deployment
- **isla-5-tecnologia** (máx. 28)
  - es (Definido): Cloudflare
  - en (Definido): Cloudflare
- **isla-5-funcion** (máx. 70)
  - es (Definido): Publica lo que ya se aprobó.
  - en (Definido): Publishes what has been approved.

- **isla-6-id** (Definido): web
- **isla-6-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): web
- **isla-6-nombre** (máx. 20)
  - es (Definido): Sitio
  - en (Definido): Site
- **isla-6-tecnologia** (máx. 28)
  - es (Definido): Astro · Three.js
  - en (Definido): Astro · Three.js
- **isla-6-funcion** (máx. 70)
  - es (Definido): El paisaje que estás recorriendo.
  - en (Definido): The landscape you are exploring.

### Pasos (de 3 a 4)

- **paso-1-texto** (máx. 50)
  - es (Definido): Una skill le dice a la IA qué preguntarme.
  - en (Definido): A skill tells the AI what to ask me.
- **paso-1-ruta** (Definido; ruta): rul > ia

- **paso-2-texto** (máx. 50)
  - es (Definido): Lo que respondo queda en un documento.
  - en (Definido): My answers go into a document.
- **paso-2-ruta** (Definido; ruta): ia > doc

- **paso-3-texto** (máx. 50)
  - es (Definido): Con él se construye, y las pruebas revisan.
  - en (Definido): It guides the build, and the tests check it.
- **paso-3-ruta** (Definido; ruta): doc > pru

- **paso-4-texto** (máx. 50)
  - es (Definido): Lo que apruebo se publica en el sitio.
  - en (Definido): What I approve is published on the site.
- **paso-4-ruta** (Definido; ruta): pru > des > web

## 6. Medios

### Videos (1 o más)

- **video-1-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-1-pantalla** (Definido): Cine y ficha
- **video-1-accion** (Definido): se recorren los proyectos en el cine, la cámara entra en la ficha de Taskia y vuelve
- **video-1-medidas** (Definido): 1280 × 800
- **video-1-archivo** (Definido): cine.mp4
- **video-1-titulo** (máx. 22)
  - es (Definido): Del cine a la ficha
  - en (Definido): From cinema to page
- **video-1-alternativo**
  - es (Definido): Se elige un proyecto en el autocine, la cámara entra en su ficha y vuelve al cine.
  - en (Definido): A project is picked at the drive-in, the camera moves into its page and comes back.

- **video-2-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-2-pantalla** (Definido): Landing
- **video-2-accion** (Definido): se baja por el iceberg, nivel por nivel, hasta el primer proyecto
- **video-2-medidas** (Definido): 1280 × 800
- **video-2-archivo** (Definido): landing.mp4
- **video-2-titulo** (máx. 22)
  - es (Definido): Bajar por el iceberg
  - en (Definido): Down the iceberg
- **video-2-alternativo**
  - es (Definido): La página baja por el iceberg: un nivel por habilidad, hasta llegar a los proyectos.
  - en (Definido): The page goes down the iceberg, one level per skill, until it reaches the projects.

- **video-3-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-3-pantalla** (Definido): Mapa de EPLA
- **video-3-accion** (Definido): se eligen los pasos y dos pingüinos explican su isla
- **video-3-medidas** (Definido): 1280 × 800
- **video-3-archivo** (Definido): mapa.mp4
- **video-3-titulo** (máx. 22)
  - es (Definido): El mapa por dentro
  - en (Definido): The inner map
- **video-3-alternativo**
  - es (Definido): Los pingüinos llevan la información entre islas y cuentan qué hace cada una.
  - en (Definido): Penguins carry information between islands and explain what each one does.

- **video-4-plataforma** (Definido; opciones: navegador, celular): celular
- **video-4-pantalla** (Definido): Cine y ficha
- **video-4-accion** (Definido): se elige SEIMA en el cine y se lee su ficha
- **video-4-medidas** (Definido): 1080 × 2280
- **video-4-archivo** (Definido): celular.mp4
- **video-4-titulo** (máx. 22)
  - es (Definido): En el celular
  - en (Definido): On a phone
- **video-4-alternativo**
  - es (Definido): En el celular se elige un proyecto del cine y se recorre su ficha.
  - en (Definido): On a phone, a project is picked from the cinema and its page is explored.

### Capturas (3 o más)

- **captura-1-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-1-pantalla** (Definido): Cine
- **captura-1-accion** (Definido): el autocine con la lista de proyectos
- **captura-1-medidas** (Definido): 1600 × 1000
- **captura-1-archivo** (Definido): captura-cine.png
- **captura-1-titulo** (máx. 28)
  - es (Definido): El cine
  - en (Definido): The cinema
- **captura-1-alternativo**
  - es (Definido): Autocine sobre el hielo con la lista de proyectos y la pantalla.
  - en (Definido): Drive-in cinema on the ice with the project list and the screen.

- **captura-2-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-2-pantalla** (Definido): Ficha
- **captura-2-accion** (Definido): la primera pantalla de una ficha
- **captura-2-medidas** (Definido): 1600 × 1000
- **captura-2-archivo** (Definido): captura-ficha.png
- **captura-2-titulo** (máx. 28)
  - es (Definido): Una ficha
  - en (Definido): A project page
- **captura-2-alternativo**
  - es (Definido): Ficha de Taskia con su escena nocturna, su video y sus datos.
  - en (Definido): Taskia page with its night scene, its video and its facts.

- **captura-3-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-3-pantalla** (Definido): Mapa
- **captura-3-accion** (Definido): el mapa de EVA con un pingüino que explica su isla
- **captura-3-medidas** (Definido): 1600 × 1000
- **captura-3-archivo** (Definido): captura-mapa.png
- **captura-3-titulo** (máx. 28)
  - es (Definido): El mapa
  - en (Definido): The map
- **captura-3-alternativo**
  - es (Definido): Mapa de islas de EVA; un pingüino explica la suya en un globo.
  - en (Definido): EVA island map; a penguin explains its island in a speech bubble.

- **captura-4-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-4-pantalla** (Definido): Prototipo
- **captura-4-accion** (Definido): la portada del prototipo
- **captura-4-medidas** (Definido): 1600 × 1000
- **captura-4-archivo** (Definido): captura-prototipo.png
- **captura-4-titulo** (máx. 28)
  - es (Definido): El prototipo
  - en (Definido): The prototype
- **captura-4-alternativo**
  - es (Definido): Portada del prototipo: el nombre sobre un iceberg al amanecer.
  - en (Definido): Prototype cover: the name above an iceberg at sunrise.

- **captura-5-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-5-pantalla** (Definido): Sitio
- **captura-5-accion** (Definido): la misma portada, ya en el sitio
- **captura-5-medidas** (Definido): 1600 × 1000
- **captura-5-archivo** (Definido): captura-sitio.png
- **captura-5-titulo** (máx. 28)
  - es (Definido): El sitio
  - en (Definido): The site
- **captura-5-alternativo**
  - es (Definido): La misma portada en el sitio terminado, igual a la del prototipo.
  - en (Definido): The same cover on the finished site, matching the prototype.

- **captura-6-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-6-pantalla** (Definido): Conversación con la skill
- **captura-6-accion** (Definido): un extracto de cuando se sumó este proyecto
- **captura-6-medidas** (Definido): 1600 × 1000
- **captura-6-archivo** (Definido): captura-skill.png
- **captura-6-titulo** (máx. 28)
  - es (Definido): La skill pregunta
  - en (Definido): The skill asks
- **captura-6-alternativo**
  - es (Definido): La skill propone tres escenas y hace cuatro preguntas; Sebastián responde.
  - en (Definido): The skill proposes three scenes and asks four questions; Sebastián answers.

- **captura-7-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-7-pantalla** (Definido): Documento
- **captura-7-accion** (Definido): el documento de este proyecto junto a su ficha
- **captura-7-medidas** (Definido): 1600 × 1000
- **captura-7-archivo** (Definido): captura-documento.png
- **captura-7-titulo** (máx. 28)
  - es (Definido): Del documento a la ficha
  - en (Definido): From document to page
- **captura-7-alternativo**
  - es (Definido): El documento de Seroven junto a la ficha que sale de él.
  - en (Definido): The Seroven document next to the page it produces.

- **captura-8-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-8-pantalla** (Definido): Carpetas
- **captura-8-accion** (Definido): las carpetas de un proyecto y las de las reglas
- **captura-8-medidas** (Definido): 1600 × 1000
- **captura-8-archivo** (Definido): captura-carpetas.png
- **captura-8-titulo** (máx. 28)
  - es (Definido): Las carpetas
  - en (Definido): The folders
- **captura-8-alternativo**
  - es (Definido): Árbol de carpetas: cada proyecto tiene la suya, aparte del motor.
  - en (Definido): Folder tree: each project has its own, apart from the engine.

## 7. Animaciones propias

- **animacion-cine** (Definido): el plano del iceberg a un lado y, al otro, un robotito junto a bloques que se apilan
- **animacion-orilla** (Definido): un taller donde se arma en maqueta el iceberg de la portada: un pingüino dirige junto al plano, un robotito trae bloques y la punta se coloca una y otra vez
- **animacion-suelo** (Definido): píxeles de colores sueltos, como los que faltan por colocar

## 8. Pendientes

Nada pendiente.

## 9. Historial del documento

- 2026-12-26: el sitio se publica en seroven.dev: pasa a "En producción" y suma su enlace
- 2026-12-26: Sebastián aprueba los textos y los medios, y elige la escena de la maqueta entre tres: muestra a la vez el prototipo, su dirección y la IA. El ambiente pasa de noche a día, la luz de la portada, porque Taskia va al lado y ya usa la noche
- 2026-12-26: se crea el documento, en el lugar de Vocalis, con lo que dijo Sebastián y lo comprobado en el repositorio
