# EPLA

## 1. Resumen

- **id** (Definido): epla
- **nombre** (Definido): EPLA
- **tipo** (Definido; opciones: principal, secundario): principal
- **orden** (Definido; número): 1
- **ambiente** (Definido; opciones: día, hielo blanco, ventisca, atardecer, noche): día
- **plataforma** (Definido; opciones: web, móvil, web y móvil): web y móvil
- **situacion** (Definido; opciones: en producción, en beta, en desarrollo, retirado): en producción
- **procedencia**
  - es (Definido): Grupo Flesan
  - en (Definido): Grupo Flesan
- **rol**
  - es (Definido): Desarrollo completo
  - en (Definido): End-to-end development
- **tecnologias** (Definido; de 1 a 4, separadas por comas): Flutter, Vue, Django, MySQL

### Enlaces (de 0 a 3)

## 2. Permisos y límites

- **permiso** (Definido; opciones: no hace falta, concedido, pendiente): concedido
- **se-puede-mostrar** (Definido): videos e imágenes con datos ficticios, y las cifras que ya están en el CV
- **no-debe-aparecer** (Definido): enlaces de ningún tipo, tampoco a las tiendas de aplicaciones; nombres de personas y de obras, montos y direcciones internas; detalles de seguridad o de infraestructura
- **datos-ficticios** (Definido; opciones: sí, no): sí

## 3. Textos de la ficha

**Total de la ficha:** máx. 250 palabras por idioma, o 350 si es principal, sumando las secciones 3, 4 y 5.

- **frase** (máx. 90)
  - es (Definido): Avisa de riesgos en obra y los sigue hasta resolverlos.
  - en (Definido): Flags hazards on building sites and tracks them until fixed.
- **problema** (máx. 220)
  - es (Definido): Seguridad y Salud registraba los riesgos entre Excel y un sistema con demasiados errores.
  - en (Definido): Health and Safety logged hazards in Excel and an older system full of errors.
- **resultado** (máx. 180)
  - es (Definido): EPLA reemplazó a ambos y conserva el historial. Cada reporte muestra riesgo, plazo y responsables.
  - en (Definido): EPLA replaced both and keeps the history. Every report shows risk, deadline and people in charge.

### Lo que decidí (de 2 a 3)

- **decision-1-titulo** (máx. 35)
  - es (Definido): Reportar sin señal
  - en (Definido): Report with no signal
- **decision-1-texto** (máx. 110)
  - es (Definido): La app guarda el reporte y lo envía al volver la conexión.
  - en (Definido): The app keeps the report and sends it once back online.

- **decision-2-titulo** (máx. 35)
  - es (Definido): No avanzar sin evidencia
  - en (Definido): No progress without evidence
- **decision-2-texto** (máx. 110)
  - es (Definido): En la app, el plan de acción pide una prueba antes de seguir.
  - en (Definido): In the app, the action plan needs proof before moving on.

- **decision-3-titulo** (máx. 35)
  - es (Definido): Calcular la gravedad
  - en (Definido): Calculate the severity
- **decision-3-texto** (máx. 110)
  - es (Definido): Una fórmula suma la tarea y lo que puede ocurrir. La tarjeta roja va al máximo.
  - en (Definido): A formula adds up the task and what could happen. A red card gets the top level.

### Cómo se usa (de 3 a 5; secundario, 3)

- **funcion-1-titulo** (máx. 30)
  - es (Definido): Todos los reportes en un lugar
  - en (Definido): Every report in one place
- **funcion-1-texto** (máx. 90)
  - es (Definido): De la web, la app y un bot de WhatsApp, con su riesgo y estado.
  - en (Definido): From the web, the app and a WhatsApp bot, with risk and status.

- **funcion-2-titulo** (máx. 30)
  - es (Definido): Del riesgo a la solución
  - en (Definido): From hazard to fix
- **funcion-2-texto** (máx. 90)
  - es (Definido): El reporte guarda la foto del problema y la de su corrección.
  - en (Definido): Each report holds photos of the problem and of its fix.

- **funcion-3-titulo** (máx. 30)
  - es (Definido): Métricas para decidir
  - en (Definido): Metrics to decide with
- **funcion-3-texto** (máx. 90)
  - es (Definido): Reportes por mes, tiempos y tarjetas rojas.
  - en (Definido): Monthly reports, times and red cards.

## 4. Números

### Cifras (de 2 a 3, opcional)

- **numero-1-cifra**
  - es (Definido): ~3.000
  - en (Definido): ~3,000
- **numero-1-texto** (máx. 50)
  - es (Definido): usuarios
  - en (Definido): users
- **numero-1-fuente** (Definido): estimación de Sebastián del momento de mayor uso, diciembre de 2026; también en el CV

- **numero-2-cifra**
  - es (Definido): ~5.000
  - en (Definido): ~5,000
- **numero-2-texto** (máx. 50)
  - es (Definido): reportes al mes
  - en (Definido): reports per month
- **numero-2-fuente** (Definido): estimación de Sebastián del momento de mayor uso, diciembre de 2026; también en el CV

- **numero-3-cifra**
  - es (Definido): 2–3 s
  - en (Definido): 2–3 s
- **numero-3-texto** (máx. 50)
  - es (Definido): en cargas que tomaban de 2 a 3 minutos
  - en (Definido): for loads that used to take 2 to 3 minutes
- **numero-3-fuente** (Definido): CV; confirmada por Sebastián, diciembre de 2026

## 5. Mapa del sistema

### Capas

- **capa-interfaz** (Definido): App móvil en Flutter para Android e iOS, y panel web en Vue y TypeScript
- **capa-logica** (Definido): API en Django REST Framework
- **capa-datos** (Definido): MySQL
- **capa-ia** (Definido): No tiene: la gravedad sale de una fórmula
- **capa-externos** (Definido): Correo, y un bot de WhatsApp que es un proyecto aparte y envía sus reportes con una integración
- **capa-despliegue** (Definido): Existe, pero va sin isla: no se muestra infraestructura

### Islas (de 3 a 7)

- **isla-1-id** (Definido): app
- **isla-1-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): mobile
- **isla-1-nombre** (máx. 20)
  - es (Definido): App móvil
  - en (Definido): Mobile app
- **isla-1-tecnologia** (máx. 28)
  - es (Definido): Flutter · Android e iOS
  - en (Definido): Flutter · Android and iOS
- **isla-1-funcion** (máx. 70)
  - es (Definido): Reportes desde la obra, aun sin señal.
  - en (Definido): Reports from the site, even offline.

- **isla-2-id** (Definido): bot
- **isla-2-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): chat
- **isla-2-nombre** (máx. 20)
  - es (Definido): Bot de WhatsApp
  - en (Definido): WhatsApp bot
- **isla-2-tecnologia** (máx. 28)
  - es (Definido): Proyecto aparte
  - en (Definido): Separate project
- **isla-2-funcion** (máx. 70)
  - es (Definido): Recoge reportes por chat y los envía.
  - en (Definido): Collects reports by chat and sends them.

- **isla-3-id** (Definido): web
- **isla-3-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): web
- **isla-3-nombre** (máx. 20)
  - es (Definido): Panel web
  - en (Definido): Web panel
- **isla-3-tecnologia** (máx. 28)
  - es (Definido): Vue · TypeScript
  - en (Definido): Vue · TypeScript
- **isla-3-funcion** (máx. 70)
  - es (Definido): Reportes y métricas.
  - en (Definido): Reports and metrics.

- **isla-4-id** (Definido): api
- **isla-4-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): api
- **isla-4-nombre** (máx. 20)
  - es (Definido): API de EPLA
  - en (Definido): EPLA API
- **isla-4-tecnologia** (máx. 28)
  - es (Definido): Django REST Framework
  - en (Definido): Django REST Framework
- **isla-4-funcion** (máx. 70)
  - es (Definido): Reúne y ordena los reportes.
  - en (Definido): Gathers and sorts the reports.

- **isla-5-id** (Definido): db
- **isla-5-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): db
- **isla-5-nombre** (máx. 20)
  - es (Definido): Base de datos
  - en (Definido): Database
- **isla-5-tecnologia** (máx. 28)
  - es (Definido): MySQL
  - en (Definido): MySQL
- **isla-5-funcion** (máx. 70)
  - es (Definido): Guarda reportes e historial.
  - en (Definido): Stores reports and history.

- **isla-6-id** (Definido): cor
- **isla-6-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): email
- **isla-6-nombre** (máx. 20)
  - es (Definido): Avisos
  - en (Definido): Alerts
- **isla-6-tecnologia** (máx. 28)
  - es (Definido): Correo
  - en (Definido): Email
- **isla-6-funcion** (máx. 70)
  - es (Definido): Avisa a quien debe resolver.
  - en (Definido): Notifies whoever must fix it.

### Pasos (de 3 a 4)

- **paso-1-texto** (máx. 50)
  - es (Definido): Se reporta por la app, la web o el bot.
  - en (Definido): Reports come from app, web or bot.
- **paso-1-ruta** (Definido; ruta): app > api, web > api, bot > api

- **paso-2-texto** (máx. 50)
  - es (Definido): La API lo guarda.
  - en (Definido): The API saves it.
- **paso-2-ruta** (Definido; ruta): api > db

- **paso-3-texto** (máx. 50)
  - es (Definido): Al asignarlo, se avisa por correo.
  - en (Definido): Once assigned, an email goes out.
- **paso-3-ruta** (Definido; ruta): api > cor

- **paso-4-texto** (máx. 50)
  - es (Definido): El panel muestra lo pendiente.
  - en (Definido): The panel shows what is pending.
- **paso-4-ruta** (Definido; ruta): db > api > web

## 6. Medios

### Videos (1 o más)

- **video-1-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-1-pantalla** (Definido): Gestión del reporte, cerrado
- **video-1-accion** (Definido): abre la auditoría, recorre la línea de tiempo y la cierra
- **video-1-medidas** (Definido): 1280 × 800
- **video-1-archivo** (Definido): historia.mp4
- **video-1-titulo** (máx. 22)
  - es (Definido): Historia
  - en (Definido): History
- **video-1-alternativo**
  - es (Definido): Un reporte cerrado abre su historial, con cada acción, su autor y su hora.
  - en (Definido): A closed report opens its history, with every action, its author and its time.

- **video-2-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-2-pantalla** (Definido): Nuevo reporte
- **video-2-accion** (Definido): llena el formulario, marca tarjeta roja, adjunta la foto y guarda
- **video-2-medidas** (Definido): 1280 × 800
- **video-2-archivo** (Definido): crear.mp4
- **video-2-titulo** (máx. 22)
  - es (Definido): Crear reporte
  - en (Definido): New report
- **video-2-alternativo**
  - es (Definido): Se llena un reporte de trabajo en altura con su foto y se guarda.
  - en (Definido): A report about work at height is filled in with its photo and saved.

- **video-3-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-3-pantalla** (Definido): Reportabilidad
- **video-3-accion** (Definido): filtra los reportes con tarjeta roja y vuelve a la lista completa
- **video-3-medidas** (Definido): 1280 × 800
- **video-3-archivo** (Definido): tarjeta-roja.mp4
- **video-3-titulo** (máx. 22)
  - es (Definido): Tarjeta roja
  - en (Definido): Red card
- **video-3-alternativo**
  - es (Definido): La lista de reportes se filtra y deja solo los de tarjeta roja.
  - en (Definido): The list of reports is filtered to show only red cards.

- **video-4-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-4-pantalla** (Definido): Reportabilidad y gestión del reporte
- **video-4-accion** (Definido): abre el primer reporte y vuelve a la lista
- **video-4-medidas** (Definido): 1280 × 800
- **video-4-archivo** (Definido): detalle.mp4
- **video-4-titulo** (máx. 22)
  - es (Definido): Detalle
  - en (Definido): Details
- **video-4-alternativo**
  - es (Definido): Desde la lista se abre un reporte con su foto, su riesgo y su plazo.
  - en (Definido): A report opens from the list with its photo, risk and deadline.

- **video-5-plataforma** (Definido; opciones: navegador, celular): celular
- **video-5-pantalla** (Definido): Nuevo reporte
- **video-5-accion** (Definido): llena el formulario, elige la foto y guarda
- **video-5-medidas** (Definido): 1080 × 2280
- **video-5-archivo** (Definido): app-crear.mp4
- **video-5-titulo** (máx. 22)
  - es (Definido): Crear reporte
  - en (Definido): New report
- **video-5-alternativo**
  - es (Definido): En la app se llena un reporte paso a paso, se agrega una foto y se guarda.
  - en (Definido): In the app, a report is filled in step by step, a photo is added and it is saved.

- **video-6-plataforma** (Definido; opciones: navegador, celular): celular
- **video-6-pantalla** (Definido): Reportes y detalle
- **video-6-accion** (Definido): abre un reporte, lo recorre y vuelve a la lista
- **video-6-medidas** (Definido): 1080 × 2280
- **video-6-archivo** (Definido): app-detalle.mp4
- **video-6-titulo** (máx. 22)
  - es (Definido): Detalle
  - en (Definido): Details
- **video-6-alternativo**
  - es (Definido): En la app se abre un reporte y se recorren su foto y sus datos.
  - en (Definido): In the app, a report opens and its photo and details scroll by.

- **video-7-plataforma** (Definido; opciones: navegador, celular): celular
- **video-7-pantalla** (Definido): Reportes
- **video-7-accion** (Definido): filtra por tarjeta roja y recorre la lista
- **video-7-medidas** (Definido): 1080 × 2280
- **video-7-archivo** (Definido): app-tarjeta-roja.mp4
- **video-7-titulo** (máx. 22)
  - es (Definido): Tarjeta roja
  - en (Definido): Red card
- **video-7-alternativo**
  - es (Definido): En la app la lista se filtra y deja solo los reportes de tarjeta roja.
  - en (Definido): In the app, the list is filtered to show only red cards.

### Capturas (3 o más)

- **captura-1-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-1-pantalla** (Definido): Reportabilidad
- **captura-1-accion** (Definido): la lista con el riesgo y el estado de cada reporte
- **captura-1-medidas** (Definido): 1600 × 1000
- **captura-1-archivo** (Definido): captura-lista.png
- **captura-1-titulo** (máx. 28)
  - es (Definido): Lista de reportes
  - en (Definido): List of reports
- **captura-1-alternativo**
  - es (Definido): Tabla de reportes de varias obras, con su riesgo, su estado y su plazo.
  - en (Definido): Table of reports from several sites, with their risk, status and deadline.

- **captura-2-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-2-pantalla** (Definido): Reportes, en claro
- **captura-2-accion** (Definido): las tarjetas con su estado
- **captura-2-medidas** (Definido): 1080 × 2280
- **captura-2-archivo** (Definido): captura-app-lista.png
- **captura-2-titulo** (máx. 28)
  - es (Definido): Reportes en la app
  - en (Definido): Reports in the app
- **captura-2-alternativo**
  - es (Definido): Lista de reportes en el celular, con la obra, el tipo y el estado de cada uno.
  - en (Definido): List of reports on a phone, with the site, type and status of each one.

- **captura-3-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-3-pantalla** (Definido): Gestión del reporte
- **captura-3-accion** (Definido): una zanja sin entibado, con su riesgo y su plazo
- **captura-3-medidas** (Definido): 1600 × 1000
- **captura-3-archivo** (Definido): captura-detalle.png
- **captura-3-titulo** (máx. 28)
  - es (Definido): El riesgo
  - en (Definido): The hazard
- **captura-3-alternativo**
  - es (Definido): Reporte de una zanja sin entibado, con su foto, su riesgo y su plazo de 48 horas.
  - en (Definido): Report of an unshored trench, with its photo, its risk and its 48-hour deadline.

- **captura-4-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-4-pantalla** (Definido): Plan de acción: evidencia
- **captura-4-accion** (Definido): la foto del andamio ya corregido
- **captura-4-medidas** (Definido): 1600 × 1000
- **captura-4-archivo** (Definido): captura-correccion.png
- **captura-4-titulo** (máx. 28)
  - es (Definido): La corrección
  - en (Definido): The fix
- **captura-4-alternativo**
  - es (Definido): Evidencia de un andamio corregido, con la plataforma completa y las tablas fijas.
  - en (Definido): Evidence of a repaired scaffold, with a full platform and its boards secured.

- **captura-5-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-5-pantalla** (Definido): Detalle del reporte
- **captura-5-accion** (Definido): la foto, los datos y las etapas
- **captura-5-medidas** (Definido): 1080 × 2280
- **captura-5-archivo** (Definido): captura-app-detalle.png
- **captura-5-titulo** (máx. 28)
  - es (Definido): Detalle en la app
  - en (Definido): Details in the app
- **captura-5-alternativo**
  - es (Definido): Reporte de un borde de losa sin baranda en el celular, con sus etapas arriba.
  - en (Definido): Report of a slab edge without a guardrail on a phone, with its stages at the top.

- **captura-6-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-6-pantalla** (Definido): Métricas: operación
- **captura-6-accion** (Definido): los totales y los reportes por mes
- **captura-6-medidas** (Definido): 1600 × 1000
- **captura-6-archivo** (Definido): captura-operacion.png
- **captura-6-titulo** (máx. 28)
  - es (Definido): Operación
  - en (Definido): Operations
- **captura-6-alternativo**
  - es (Definido): Total de reportes, cuántos siguen abiertos y un gráfico por mes y estado.
  - en (Definido): Total reports, how many are still open and a chart by month and status.

- **captura-7-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-7-pantalla** (Definido): Métricas: tiempos
- **captura-7-accion** (Definido): los indicadores y la evolución mensual
- **captura-7-medidas** (Definido): 1600 × 1000
- **captura-7-archivo** (Definido): captura-tiempos.png
- **captura-7-titulo** (máx. 28)
  - es (Definido): Tiempos
  - en (Definido): Times
- **captura-7-alternativo**
  - es (Definido): Ocho indicadores de respuesta y resolución, y su evolución mensual.
  - en (Definido): Eight response and resolution indicators, and how they change each month.

- **captura-8-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-8-pantalla** (Definido): Métricas: tarjeta roja
- **captura-8-accion** (Definido): los indicadores de los casos críticos
- **captura-8-medidas** (Definido): 1600 × 1000
- **captura-8-archivo** (Definido): captura-tarjeta-roja.png
- **captura-8-titulo** (máx. 28)
  - es (Definido): Tarjetas rojas
  - en (Definido): Red cards
- **captura-8-alternativo**
  - es (Definido): Cuántas tarjetas rojas hay, cuántas siguen abiertas y un gráfico por mes.
  - en (Definido): How many red cards there are, how many are still open and a chart by month.

## 7. Animaciones propias

- **animacion-cine** (Definido): conos y una valla a los lados, y todo el público con casco
- **animacion-orilla** (Definido): una obra con su estructura, una grúa que gira y un casco enorme; los pingüinos trabajan y cargan cajas
- **animacion-suelo** (Definido): conos unidos por cinta de seguridad
- **animacion-lamina** (Definido; solo principal): costa de día con témpanos, pingüinos, una foca, una ballena y aves

## 8. Pendientes

Nada pendiente.

## 9. Historial del documento

- 2026-12-25: textos, cifras, mapa, videos y capturas definitivos, en los dos idiomas. El bot de WhatsApp queda como un proyecto aparte que se integra, y el mapa ya no lleva IA
- 2026-12-25: videos y capturas sin tope, cada uno con su título
- 2026-12-25: se suman las capas de la arquitectura, con lo que ya decía el mapa
- 2026-12-24: se crea el documento con lo decidido y con los textos del prototipo como referencia
