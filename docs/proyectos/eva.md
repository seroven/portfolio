# EVA

## 1. Resumen

- **id** (Definido): eva
- **nombre** (Definido): EVA
- **tipo** (Definido; opciones: principal, secundario): principal
- **orden** (Definido; número): 3
- **ambiente** (Definido; opciones: día, hielo blanco, ventisca, atardecer, noche): ventisca
- **plataforma** (Definido; opciones: web, móvil, web y móvil): web
- **situacion** (Definido; opciones: en producción, en beta, en desarrollo, retirado): en producción
- **procedencia**
  - es (Definido): Grupo Flesan
  - en (Definido): Grupo Flesan
- **rol** (Definido; opciones: desarrollador fullstack, arquitecto y desarrollador fullstack, fundador y desarrollador fullstack): arquitecto y desarrollador fullstack
- **tecnologias** (Definido; de 1 a 4, separadas por comas): React, TypeScript, FastAPI, PostgreSQL

### Enlaces (de 0 a 3)

## 2. Permisos y límites

- **permiso** (Definido; opciones: no hace falta, concedido, pendiente): concedido
- **se-puede-mostrar** (Definido): videos e imágenes con datos ficticios
- **no-debe-aparecer** (Definido): enlaces de ningún tipo; nombres de personas y de obras, montos y direcciones internas; detalles de seguridad o de infraestructura
- **datos-ficticios** (Definido; opciones: sí, no): sí

## 3. Textos de la ficha

**Total de la ficha:** máx. 250 palabras por idioma, o 350 si es principal, sumando las secciones 3, 4 y 5.

- **frase** (máx. 90)
  - es (Definido): Mesa de ayuda que mide cuánto tarda cada área en resolver.
  - en (Definido): Help desk that measures how long each area takes to resolve.
- **problema** (máx. 220)
  - es (Definido): La herramienta anterior era costosa, lenta y casi no se podía adaptar. Cada área tenía que acomodarse a ella.
  - en (Definido): The previous tool was expensive, slow and hard to adapt. Every area had to bend to it.
- **resultado** (máx. 180)
  - es (Definido): EVA reemplazó esa herramienta y conserva su historial. Cada área ve si cumple sus plazos.
  - en (Definido): EVA replaced that tool and keeps its history. Each area sees whether it meets its deadlines.

### Lo que decidí (de 2 a 3)

- **decision-1-titulo** (máx. 35)
  - es (Definido): Medir solo las horas hábiles
  - en (Definido): Count only working hours
- **decision-1-texto** (máx. 110)
  - es (Definido): El plazo corre de lunes a viernes, de 9 a 6, y se detiene en las pausas.
  - en (Definido): The clock runs Monday to Friday, 9 to 6, and stops when a ticket is on hold.

- **decision-2-titulo** (máx. 35)
  - es (Definido): A cada área, solo su tiempo
  - en (Definido): Each area, only its own time
- **decision-2-texto** (máx. 110)
  - es (Definido): Si un ticket cambia de área, cada una suma solo sus horas.
  - en (Definido): If a ticket changes area, each one adds up only its own hours.

- **decision-3-titulo** (máx. 35)
  - es (Definido): Calcular el plazo, no guardarlo
  - en (Definido): Calculate the time, not store it
- **decision-3-texto** (máx. 110)
  - es (Definido): Se guarda cada evento con su hora. Si cambia un límite, los reportes se recalculan.
  - en (Definido): Every event is saved with its time. If a limit changes, reports are recalculated.

### Cómo se usa (de 3 a 5; secundario, 3)

- **funcion-1-titulo** (máx. 30)
  - es (Definido): Cada pedido, a la vista
  - en (Definido): Every request in plain sight
- **funcion-1-texto** (máx. 90)
  - es (Definido): Conversación, archivos y estado en un lugar, y un tablero con todos.
  - en (Definido): Conversation, files and status in one place, and a board with every ticket.

- **funcion-2-titulo** (máx. 30)
  - es (Definido): Reglas y plazos sin programar
  - en (Definido): Rules and deadlines, no code
- **funcion-2-texto** (máx. 90)
  - es (Definido): El administrador ajusta plazos y reglas desde la pantalla.
  - en (Definido): Admins adjust deadlines and rules from the screen.

- **funcion-3-titulo** (máx. 30)
  - es (Definido): Cumplimiento de plazos
  - en (Definido): On-time performance
- **funcion-3-texto** (máx. 90)
  - es (Definido): Qué áreas llegan a tiempo y cómo cambia mes a mes.
  - en (Definido): Which areas deliver on time and how it changes each month.

## 4. Números

### Cifras (de 2 a 3, opcional)

- **numero-1-cifra**
  - es (Definido): ~1.000
  - en (Definido): ~1,000
- **numero-1-texto** (máx. 50)
  - es (Definido): tickets al mes
  - en (Definido): tickets per month
- **numero-1-fuente** (Definido): promedio del último año en la herramienta anterior, redondeado; Sebastián confirmó que EVA tiene el mismo tráfico o más, diciembre de 2026

- **numero-2-cifra**
  - es (Definido): ~200
  - en (Definido): ~200
- **numero-2-texto** (máx. 50)
  - es (Definido): personas al mes
  - en (Definido): people per month
- **numero-2-fuente** (Definido): promedio del último año en la herramienta anterior, redondeado; Sebastián confirmó que EVA tiene el mismo tráfico o más, diciembre de 2026

## 5. Mapa del sistema

### Capas

- **capa-interfaz** (Definido): Portal en React y TypeScript
- **capa-logica** (Definido): API en FastAPI, que también calcula los plazos, y un proceso aparte en Python para las reglas periódicas
- **capa-datos** (Definido): PostgreSQL
- **capa-ia** (Definido): No tiene: no usa modelos de IA
- **capa-externos** (Definido): Correo y otros sistemas que usan la API de integración
- **capa-despliegue** (Definido): Servidor propio. Va sin isla: no se muestra infraestructura

### Islas (de 3 a 7)

- **isla-1-id** (Definido): web
- **isla-1-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): web
- **isla-1-nombre** (máx. 20)
  - es (Definido): Portal
  - en (Definido): Portal
- **isla-1-tecnologia** (máx. 28)
  - es (Definido): React · TypeScript
  - en (Definido): React · TypeScript
- **isla-1-funcion** (máx. 70)
  - es (Definido): Crear y atender tickets, y ver reportes.
  - en (Definido): Create and handle tickets, and see reports.

- **isla-2-id** (Definido): ext
- **isla-2-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): antenna
- **isla-2-nombre** (máx. 20)
  - es (Definido): Otros sistemas
  - en (Definido): Other systems
- **isla-2-tecnologia** (máx. 28)
  - es (Definido): API de integración
  - en (Definido): Integration API
- **isla-2-funcion** (máx. 70)
  - es (Definido): Crean y siguen tickets sin abrir el portal.
  - en (Definido): Create and track tickets without the portal.

- **isla-3-id** (Definido): api
- **isla-3-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): api
- **isla-3-nombre** (máx. 20)
  - es (Definido): API de EVA
  - en (Definido): EVA API
- **isla-3-tecnologia** (máx. 28)
  - es (Definido): FastAPI
  - en (Definido): FastAPI
- **isla-3-funcion** (máx. 70)
  - es (Definido): Aplica las reglas y calcula los plazos.
  - en (Definido): Applies the rules and calculates deadlines.

- **isla-4-id** (Definido): per
- **isla-4-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): clock
- **isla-4-nombre** (máx. 20)
  - es (Definido): Reglas periódicas
  - en (Definido): Scheduled rules
- **isla-4-tecnologia** (máx. 28)
  - es (Definido): Python
  - en (Definido): Python
- **isla-4-funcion** (máx. 70)
  - es (Definido): Revisan cada cierto tiempo los tickets demorados.
  - en (Definido): Regularly look for delayed tickets.

- **isla-5-id** (Definido): cor
- **isla-5-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): email
- **isla-5-nombre** (máx. 20)
  - es (Definido): Avisos
  - en (Definido): Alerts
- **isla-5-tecnologia** (máx. 28)
  - es (Definido): Correo
  - en (Definido): Email
- **isla-5-funcion** (máx. 70)
  - es (Definido): Avisa cuando un ticket cambia.
  - en (Definido): Lets people know when a ticket changes.

- **isla-6-id** (Definido): db
- **isla-6-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): db
- **isla-6-nombre** (máx. 20)
  - es (Definido): Base de datos
  - en (Definido): Database
- **isla-6-tecnologia** (máx. 28)
  - es (Definido): PostgreSQL
  - en (Definido): PostgreSQL
- **isla-6-funcion** (máx. 70)
  - es (Definido): Guarda tickets, mensajes e historial.
  - en (Definido): Stores tickets, messages and history.

### Pasos (de 3 a 4)

- **paso-1-texto** (máx. 50)
  - es (Definido): La solicitud llega del portal u otro sistema.
  - en (Definido): A request arrives from the portal or a system.
- **paso-1-ruta** (Definido; ruta): web > api, ext > api

- **paso-2-texto** (máx. 50)
  - es (Definido): La API la guarda y envía el aviso.
  - en (Definido): The API saves it and sends the alert.
- **paso-2-ruta** (Definido; ruta): api > db, api > cor

- **paso-3-texto** (máx. 50)
  - es (Definido): Las reglas periódicas revisan lo demorado.
  - en (Definido): Scheduled rules look for what is delayed.
- **paso-3-ruta** (Definido; ruta): per > api

- **paso-4-texto** (máx. 50)
  - es (Definido): El portal muestra quién cumple su plazo.
  - en (Definido): The portal shows who meets their deadline.
- **paso-4-ruta** (Definido; ruta): db > api > web

## 6. Medios

### Videos (1 o más)

- **video-1-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-1-pantalla** (Definido): Reporte: portada
- **video-1-accion** (Definido): cambia el periodo de año a mes, a semana y otra vez a año
- **video-1-medidas** (Definido): 1280 × 800
- **video-1-archivo** (Definido): plazos.mp4
- **video-1-titulo** (máx. 22)
  - es (Definido): Reporte
  - en (Definido): Report
- **video-1-alternativo**
  - es (Definido): Un reporte de plazos cambia al elegir el mes, la semana y el año.
  - en (Definido): A deadline report changes as the month, week and year are selected.

- **video-2-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-2-pantalla** (Definido): Nuevo ticket
- **video-2-accion** (Definido): abre el formulario, elige el área y el servicio, escribe el pedido y lo crea
- **video-2-medidas** (Definido): 1280 × 800
- **video-2-archivo** (Definido): crear.mp4
- **video-2-titulo** (máx. 22)
  - es (Definido): Crear ticket
  - en (Definido): Create ticket
- **video-2-alternativo**
  - es (Definido): Se llena un pedido de materiales y aparece en la lista con su código.
  - en (Definido): A request for materials is filled in and appears in the list with its code.

- **video-3-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-3-pantalla** (Definido): Cola y detalle del ticket
- **video-3-accion** (Definido): toma el ticket, responde y lo marca como resuelto
- **video-3-medidas** (Definido): 1280 × 800
- **video-3-archivo** (Definido): atender.mp4
- **video-3-titulo** (máx. 22)
  - es (Definido): Atender
  - en (Definido): Handle
- **video-3-alternativo**
  - es (Definido): Alguien de Compras toma el ticket, responde y lo marca como resuelto.
  - en (Definido): Someone in Purchasing takes the ticket, replies and marks it as resolved.

- **video-4-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-4-pantalla** (Definido): Detalle del ticket y encuesta
- **video-4-accion** (Definido): acepta la solución y califica la atención
- **video-4-medidas** (Definido): 1280 × 800
- **video-4-archivo** (Definido): cerrar.mp4
- **video-4-titulo** (máx. 22)
  - es (Definido): Cerrar
  - en (Definido): Close
- **video-4-alternativo**
  - es (Definido): Quien pidió acepta la solución y califica la atención con estrellas.
  - en (Definido): The requester accepts the solution and rates the service with stars.

### Capturas (3 o más)

- **captura-1-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-1-pantalla** (Definido): Detalle del ticket
- **captura-1-accion** (Definido): la conversación, los adjuntos y los datos del pedido
- **captura-1-medidas** (Definido): 1600 × 1000
- **captura-1-archivo** (Definido): captura-detalle.png
- **captura-1-titulo** (máx. 28)
  - es (Definido): Detalle del ticket
  - en (Definido): Ticket details
- **captura-1-alternativo**
  - es (Definido): Un ticket con su conversación, sus archivos y los datos del pedido al lado.
  - en (Definido): A ticket with its conversation, its files and the request details beside them.

- **captura-2-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-2-pantalla** (Definido): Tablero
- **captura-2-accion** (Definido): las cinco columnas con tickets de varias áreas
- **captura-2-medidas** (Definido): 1600 × 1000
- **captura-2-archivo** (Definido): captura-tablero.png
- **captura-2-titulo** (máx. 28)
  - es (Definido): Tablero por estado
  - en (Definido): Board by status
- **captura-2-alternativo**
  - es (Definido): Tablero con cinco columnas: abierto, en proceso, en espera, resuelto y cerrado.
  - en (Definido): Board with five columns: open, in progress, on hold, resolved and closed.

- **captura-3-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-3-pantalla** (Definido): Reglas de negocio
- **captura-3-accion** (Definido): cuatro reglas con su cuándo, si y entonces
- **captura-3-medidas** (Definido): 1600 × 1000
- **captura-3-archivo** (Definido): captura-reglas.png
- **captura-3-titulo** (máx. 28)
  - es (Definido): Reglas automáticas
  - en (Definido): Automatic rules
- **captura-3-alternativo**
  - es (Definido): Cuatro reglas que dicen cuándo actúan, con qué condición y qué hacen.
  - en (Definido): Four rules stating when they run, on what condition and what they do.

- **captura-4-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-4-pantalla** (Definido): Servicios y SLA
- **captura-4-accion** (Definido): los plazos de Compras por prioridad
- **captura-4-medidas** (Definido): 1600 × 1000
- **captura-4-archivo** (Definido): captura-limites.png
- **captura-4-titulo** (máx. 28)
  - es (Definido): Plazos por prioridad
  - en (Definido): Deadlines by priority
- **captura-4-alternativo**
  - es (Definido): Tabla con el tiempo de respuesta y de resolución para cada prioridad.
  - en (Definido): Table with the response and resolution time for each priority.

- **captura-5-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-5-pantalla** (Definido): Reporte: portada
- **captura-5-accion** (Definido): los cinco indicadores y los dos gráficos
- **captura-5-medidas** (Definido): 1600 × 1000
- **captura-5-archivo** (Definido): captura-reporte.png
- **captura-5-titulo** (máx. 28)
  - es (Definido): Resumen del año
  - en (Definido): Year overview
- **captura-5-alternativo**
  - es (Definido): Reporte con cinco indicadores, la evolución del cumplimiento y el volumen por servicio.
  - en (Definido): Report with five indicators, on-time performance over time and volume by service.

- **captura-6-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-6-pantalla** (Definido): Reporte: áreas
- **captura-6-accion** (Definido): la tabla, la evolución y el ranking por área
- **captura-6-medidas** (Definido): 1600 × 1000
- **captura-6-archivo** (Definido): captura-areas.png
- **captura-6-titulo** (máx. 28)
  - es (Definido): Comparación por área
  - en (Definido): Comparison by area
- **captura-6-alternativo**
  - es (Definido): Tabla de áreas y ranking de cumplimiento frente a la meta.
  - en (Definido): Table of areas and their on-time ranking against the target.

## 7. Animaciones propias

- **animacion-cine** (Definido): un faro a un lado, un poste con campana al otro y el público con tickets en alto
- **animacion-orilla** (Definido): una cabaña de ayuda con ventanilla y un faro; los pingüinos esperan con su ticket
- **animacion-suelo** (Definido): postes con luz y tickets que se lleva el viento
- **animacion-lamina** (Definido; solo principal): un faro barre la tormenta con su luz y los pingüinos hacen fila con sus tickets hacia la cabaña de ayuda

## 8. Pendientes

Nada pendiente.

## 9. Historial del documento

- 2026-12-25: videos y capturas con el nombre de Grupo Flesan, igual que la procedencia
- 2026-12-25: textos, cifras, mapa, videos y capturas definitivos, en los dos idiomas. El reloj pasa a ser las reglas periódicas, porque el plazo lo calcula la API
- 2026-12-25: videos y capturas sin tope, cada uno con su título
- 2026-12-25: se suman las capas de la arquitectura, con lo que ya decía el mapa
- 2026-12-24: se crea el documento con lo decidido y con los textos del prototipo como referencia
