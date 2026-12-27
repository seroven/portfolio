# SEIMA

## 1. Resumen

- **id** (Definido): seima
- **nombre** (Definido): SEIMA
- **tipo** (Definido; opciones: principal, secundario): principal
- **orden** (Definido; número): 4
- **ambiente** (Definido; opciones: día, hielo blanco, ventisca, atardecer, noche): atardecer
- **plataforma** (Definido; opciones: web, móvil, web y móvil): web y móvil
- **situacion** (Definido; opciones: en producción, en beta, en desarrollo, retirado): en producción
- **procedencia**
  - es (Definido): Negocio familiar
  - en (Definido): Family business
- **rol** (Definido; opciones: desarrollador fullstack, arquitecto y desarrollador fullstack, fundador y desarrollador fullstack): arquitecto y desarrollador fullstack
- **tecnologias** (Definido; de 1 a 4, separadas por comas): Astro, Flutter, Express, PostgreSQL

### Enlaces (de 0 a 3)

- **enlace-1-tipo** (Definido; opciones: web, android, ios, repositorio): web
- **enlace-1-url** (Definido): https://seima.com.pe

- **enlace-2-tipo** (Definido; opciones: web, android, ios, repositorio): repositorio
- **enlace-2-url** (Definido): https://github.com/seroven/seima_web/tree/production

## 2. Permisos y límites

- **permiso** (Definido; opciones: no hace falta, concedido, pendiente): no hace falta
- **se-puede-mostrar** (Definido): la web pública, su enlace y las obras que ya se ven en ella
- **no-debe-aparecer** (Definido): pedidos o datos de clientes reales, cifras de visitas, y caras o placas en las fotos
- **datos-ficticios** (Definido; opciones: sí, no): no

## 3. Textos de la ficha

**Total de la ficha:** máx. 250 palabras por idioma, o 350 si es principal, sumando las secciones 3, 4 y 5.

- **frase** (máx. 90)
  - es (Definido): Web y app para un negocio de servicios generales, el de mi papá.
  - en (Definido): Site and app for a building and finishing business: my dad's.
- **problema** (máx. 220)
  - es (Definido): El negocio necesitaba mostrar sus obras, pero las fotos nunca me llegaban. Una web que dependiera de mí se iba a quedar vieja.
  - en (Definido): The business needed to show its work, but the photos never reached me. A site that relied on me would go stale.
- **resultado** (máx. 180)
  - es (Definido): Mi papá subió solo su primera obra y dice que es tan fácil como publicar en Facebook.
  - en (Definido): My dad uploaded his first job on his own and says it is as easy as posting on Facebook.

### Lo que decidí (de 2 a 3)

- **decision-1-titulo** (máx. 35)
  - es (Definido): Que no dependa de mí
  - en (Definido): Not depending on me
- **decision-1-texto** (máx. 110)
  - es (Definido): Mi papá publica con su propia app, desde el celular donde ya tiene las fotos.
  - en (Definido): My dad publishes with his own app, on the phone that already has the photos.

- **decision-2-titulo** (máx. 35)
  - es (Definido): Una web que se rehace sola
  - en (Definido): A site that rebuilds itself
- **decision-2-texto** (máx. 110)
  - es (Definido): Las páginas salen ya armadas para cargar rápido, y cada obra nueva las vuelve a construir.
  - en (Definido): Pages are built ahead so they load fast, and every new job builds them again.

- **decision-3-titulo** (máx. 35)
  - es (Definido): Preguntas que se editan
  - en (Definido): Questions he can edit
- **decision-3-texto** (máx. 110)
  - es (Definido): Los servicios y las preguntas del cotizador se cambian en la app, sin tocar código.
  - en (Definido): The services and questions in the quote form are changed in the app, with no code.

### Cómo se usa (de 3 a 5; secundario, 3)

- **funcion-1-titulo** (máx. 30)
  - es (Definido): Publicar desde el celular
  - en (Definido): Publish from the phone
- **funcion-1-texto** (máx. 90)
  - es (Definido): La app guía cada obra en seis pasos y avisa qué falta antes de publicarla.
  - en (Definido): The app guides each job through six steps and says what is missing before it goes live.

- **funcion-2-titulo** (máx. 30)
  - es (Definido): Antes y después
  - en (Definido): Before and after
- **funcion-2-texto** (máx. 90)
  - es (Definido): Una línea que se arrastra compara la obra, y su historia se recorre por etapas.
  - en (Definido): Drag a line to compare the job, then follow its story stage by stage.

- **funcion-3-titulo** (máx. 30)
  - es (Definido): Catálogo de obras
  - en (Definido): Catalog of jobs
- **funcion-3-texto** (máx. 90)
  - es (Definido): Se filtra por ambiente, o se entra tocando una parte de la casa de la portada.
  - en (Definido): Filter it by room, or get in by tapping a part of the house on the home page.

- **funcion-4-titulo** (máx. 30)
  - es (Definido): Cotizador guiado
  - en (Definido): Guided quote
- **funcion-4-texto** (máx. 90)
  - es (Definido): Las preguntas cambian según el trabajo, y el resumen se arma al lado.
  - en (Definido): The questions change with the type of work, and the summary builds up alongside.

- **funcion-5-titulo** (máx. 30)
  - es (Definido): Atender cada pedido
  - en (Definido): Answer every request
- **funcion-5-texto** (máx. 90)
  - es (Definido): Llega un aviso al celular con lo que pide el cliente, listo para escribirle o llamar.
  - en (Definido): An alert reaches the phone with what the client needs, ready to message or call.

## 4. Números

### Cifras (de 2 a 3, opcional)

## 5. Mapa del sistema

### Capas

- **capa-interfaz** (Definido): Web pública en Astro, con React en el cotizador, y app Android en Flutter para el dueño
- **capa-logica** (Definido): API en Express y TypeScript
- **capa-datos** (Definido): PostgreSQL, y las fotos y los videos en Cloudinary
- **capa-ia** (Definido): No tiene: ninguna función la necesita
- **capa-externos** (Definido): Firebase, para los avisos al celular. WhatsApp solo se abre con un enlace, así que va sin isla
- **capa-despliegue** (Definido): Render aloja la API y construye la web; Cloudflare la entrega. La app se instala a mano, sin tienda

### Islas (de 3 a 7)

- **isla-1-id** (Definido): app
- **isla-1-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): mobile
- **isla-1-nombre** (máx. 20)
  - es (Definido): App de mi papá
  - en (Definido): My dad's app
- **isla-1-tecnologia** (máx. 28)
  - es (Definido): Flutter · Android
  - en (Definido): Flutter · Android
- **isla-1-funcion** (máx. 70)
  - es (Definido): Publica obras y atiende pedidos.
  - en (Definido): Publishes jobs and answers requests.

- **isla-2-id** (Definido): fot
- **isla-2-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): photos
- **isla-2-nombre** (máx. 20)
  - es (Definido): Fotos
  - en (Definido): Photos
- **isla-2-tecnologia** (máx. 28)
  - es (Definido): Cloudinary
  - en (Definido): Cloudinary
- **isla-2-funcion** (máx. 70)
  - es (Definido): Guarda las fotos y los videos que salen del celular.
  - en (Definido): Stores the photos and videos sent from the phone.

- **isla-3-id** (Definido): api
- **isla-3-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): api
- **isla-3-nombre** (máx. 20)
  - es (Definido): API
  - en (Definido): API
- **isla-3-tecnologia** (máx. 28)
  - es (Definido): Express · TypeScript
  - en (Definido): Express · TypeScript
- **isla-3-funcion** (máx. 70)
  - es (Definido): Revisa y ordena todo lo que llega.
  - en (Definido): Checks and sorts everything that comes in.

- **isla-4-id** (Definido): db
- **isla-4-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): db
- **isla-4-nombre** (máx. 20)
  - es (Definido): Base de datos
  - en (Definido): Database
- **isla-4-tecnologia** (máx. 28)
  - es (Definido): PostgreSQL
  - en (Definido): PostgreSQL
- **isla-4-funcion** (máx. 70)
  - es (Definido): Guarda obras, pedidos y preguntas.
  - en (Definido): Stores jobs, requests and questions.

- **isla-5-id** (Definido): ren
- **isla-5-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): crane
- **isla-5-nombre** (máx. 20)
  - es (Definido): Publicación
  - en (Definido): Publishing
- **isla-5-tecnologia** (máx. 28)
  - es (Definido): Render
  - en (Definido): Render
- **isla-5-funcion** (máx. 70)
  - es (Definido): Construye la web con cada obra nueva.
  - en (Definido): Builds the site with every new job.

- **isla-6-id** (Definido): web
- **isla-6-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): web
- **isla-6-nombre** (máx. 20)
  - es (Definido): Web pública
  - en (Definido): Public site
- **isla-6-tecnologia** (máx. 28)
  - es (Definido): Astro · React · Cloudflare
  - en (Definido): Astro · React · Cloudflare
- **isla-6-funcion** (máx. 70)
  - es (Definido): Muestra las obras y recibe pedidos.
  - en (Definido): Shows the jobs and takes requests.

- **isla-7-id** (Definido): avi
- **isla-7-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): email
- **isla-7-nombre** (máx. 20)
  - es (Definido): Avisos
  - en (Definido): Alerts
- **isla-7-tecnologia** (máx. 28)
  - es (Definido): Firebase
  - en (Definido): Firebase
- **isla-7-funcion** (máx. 70)
  - es (Definido): Suena cuando llega un pedido.
  - en (Definido): Goes off when a request comes in.

### Pasos (de 3 a 4)

- **paso-1-texto** (máx. 50)
  - es (Definido): Mi papá sube la obra y sus fotos.
  - en (Definido): My dad uploads the job and its photos.
- **paso-1-ruta** (Definido; ruta): app > api, app > fot

- **paso-2-texto** (máx. 50)
  - es (Definido): La API la guarda.
  - en (Definido): The API saves it.
- **paso-2-ruta** (Definido; ruta): api > db

- **paso-3-texto** (máx. 50)
  - es (Definido): Al publicarla, la web se vuelve a construir.
  - en (Definido): Once published, the site is built again.
- **paso-3-ruta** (Definido; ruta): api > ren > web

- **paso-4-texto** (máx. 50)
  - es (Definido): Un cliente cotiza y le llega un aviso.
  - en (Definido): A client asks for a quote and he gets an alert.
- **paso-4-ruta** (Definido; ruta): web > api > avi > app

## 6. Medios

### Videos (1 o más)

- **video-1-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-1-pantalla** (Definido): Portada
- **video-1-accion** (Definido): la casa se arma por capas y «Cocinas» lleva al catálogo
- **video-1-medidas** (Definido): 1280 × 800
- **video-1-archivo** (Definido): portada.mp4
- **video-1-titulo** (máx. 22)
  - es (Definido): Portada
  - en (Definido): Home
- **video-1-alternativo**
  - es (Definido): Una casa se arma por capas y, al tocar la cocina, se abre el catálogo filtrado.
  - en (Definido): A house is built layer by layer and tapping the kitchen opens the filtered catalog.

- **video-2-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-2-pantalla** (Definido): Ficha de una obra
- **video-2-accion** (Definido): mueve la comparación y baja a la historia
- **video-2-medidas** (Definido): 1280 × 800
- **video-2-archivo** (Definido): antes-despues.mp4
- **video-2-titulo** (máx. 22)
  - es (Definido): Antes y después
  - en (Definido): Before and after
- **video-2-alternativo**
  - es (Definido): Una línea se arrastra sobre un edificio y muestra su fachada antes y después de pintarla.
  - en (Definido): A line is dragged across a building, showing its walls before and after painting.

- **video-3-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-3-pantalla** (Definido): Cotizador
- **video-3-accion** (Definido): recorre los pasos, envía y llega a la confirmación
- **video-3-medidas** (Definido): 1280 × 800
- **video-3-archivo** (Definido): cotizador.mp4
- **video-3-titulo** (máx. 22)
  - es (Definido): Cotizador
  - en (Definido): Quote form
- **video-3-alternativo**
  - es (Definido): Un pedido de ejemplo avanza paso a paso hasta enviarse.
  - en (Definido): A sample request moves step by step until it is sent.

- **video-4-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-4-pantalla** (Definido): Proyectos y ficha
- **video-4-accion** (Definido): filtra las cocinas y abre una
- **video-4-medidas** (Definido): 1280 × 800
- **video-4-archivo** (Definido): catalogo.mp4
- **video-4-titulo** (máx. 22)
  - es (Definido): Catálogo
  - en (Definido): Catalog
- **video-4-alternativo**
  - es (Definido): El catálogo se filtra por cocinas y se abre una de ellas.
  - en (Definido): The catalog is filtered by kitchens and one of them opens.

- **video-5-plataforma** (Definido; opciones: navegador, celular): celular
- **video-5-pantalla** (Definido): Obra en borrador
- **video-5-accion** (Definido): elige la portada y publica
- **video-5-medidas** (Definido): 1080 × 2280
- **video-5-archivo** (Definido): app-publicar.mp4
- **video-5-titulo** (máx. 22)
  - es (Definido): Publicar
  - en (Definido): Publish a job
- **video-5-alternativo**
  - es (Definido): En la app, una obra completa sus últimos pasos y se publica.
  - en (Definido): In the app, a job goes through its last steps and is published.

- **video-6-plataforma** (Definido; opciones: navegador, celular): celular
- **video-6-pantalla** (Definido): Mis obras y detalle de un pedido
- **video-6-accion** (Definido): llega el aviso, lee el pedido y lo marca como contactado
- **video-6-medidas** (Definido): 1080 × 2280
- **video-6-archivo** (Definido): app-cotizacion.mp4
- **video-6-titulo** (máx. 22)
  - es (Definido): Atender un pedido
  - en (Definido): Answer a request
- **video-6-alternativo**
  - es (Definido): Llega un aviso al celular, se abre el pedido de ejemplo y se marca como contactado.
  - en (Definido): An alert reaches the phone, the sample request opens and is marked as contacted.

- **video-7-plataforma** (Definido; opciones: navegador, celular): celular
- **video-7-pantalla** (Definido): Mis obras y Comparación
- **video-7-accion** (Definido): recorre las obras y abre la comparación de una
- **video-7-medidas** (Definido): 1080 × 2280
- **video-7-archivo** (Definido): app-obras.mp4
- **video-7-titulo** (máx. 22)
  - es (Definido): Obras
  - en (Definido): Jobs
- **video-7-alternativo**
  - es (Definido): En la app se recorren las obras y se elige qué fotos comparar en una.
  - en (Definido): In the app, the jobs scroll by and the photos to compare are chosen in one.

### Capturas (3 o más)

- **captura-1-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-1-pantalla** (Definido): Mis obras
- **captura-1-accion** (Definido): las obras publicadas
- **captura-1-medidas** (Definido): 1080 × 2280
- **captura-1-archivo** (Definido): captura-app-obras.png
- **captura-1-titulo** (máx. 28)
  - es (Definido): Mis obras
  - en (Definido): My jobs
- **captura-1-alternativo**
  - es (Definido): Lista de obras en el celular, con su foto y su estado.
  - en (Definido): List of jobs on a phone, with their photo and status.

- **captura-2-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-2-pantalla** (Definido): Nuevo proyecto
- **captura-2-accion** (Definido): el nombre y el tipo de trabajo ya elegidos
- **captura-2-medidas** (Definido): 1080 × 2280
- **captura-2-archivo** (Definido): captura-app-nueva.png
- **captura-2-titulo** (máx. 28)
  - es (Definido): Nueva obra
  - en (Definido): New job
- **captura-2-alternativo**
  - es (Definido): Formulario de una obra nueva, con su nombre y los tipos de trabajo como botones.
  - en (Definido): Form for a new job, with its name and the types of work as buttons.

- **captura-3-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-3-pantalla** (Definido): Comparación
- **captura-3-accion** (Definido): la elección de las dos fotos
- **captura-3-medidas** (Definido): 1080 × 2280
- **captura-3-archivo** (Definido): captura-app-comparacion.png
- **captura-3-titulo** (máx. 28)
  - es (Definido): Elegir la comparación
  - en (Definido): Choose the comparison
- **captura-3-alternativo**
  - es (Definido): En el celular se elige una foto de antes y otra de después, con su vista previa.
  - en (Definido): On a phone, one photo from before and one from after are chosen, with a preview.

- **captura-4-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-4-pantalla** (Definido): Ficha de una obra
- **captura-4-accion** (Definido): la comparación a la mitad
- **captura-4-medidas** (Definido): 1600 × 1000
- **captura-4-archivo** (Definido): captura-comparacion.png
- **captura-4-titulo** (máx. 28)
  - es (Definido): Comparación
  - en (Definido): Comparison
- **captura-4-alternativo**
  - es (Definido): Un edificio partido en dos: celeste antes de la obra y ocre después.
  - en (Definido): A building split in two: light blue before the job and ochre after it.

- **captura-5-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-5-pantalla** (Definido): Ficha de una obra
- **captura-5-accion** (Definido): las fotos del durante y del después
- **captura-5-medidas** (Definido): 1600 × 1000
- **captura-5-archivo** (Definido): captura-etapas.png
- **captura-5-titulo** (máx. 28)
  - es (Definido): Historia por etapas
  - en (Definido): Story by stages
- **captura-5-alternativo**
  - es (Definido): Fotos de una obra agrupadas en antes, durante y después.
  - en (Definido): Photos of a job grouped into before, during and after.

- **captura-6-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-6-pantalla** (Definido): Portada
- **captura-6-accion** (Definido): la casa ya armada
- **captura-6-medidas** (Definido): 1600 × 1000
- **captura-6-archivo** (Definido): captura-casa.png
- **captura-6-titulo** (máx. 28)
  - es (Definido): Casa de la portada
  - en (Definido): House on the home page
- **captura-6-alternativo**
  - es (Definido): Portada con una casa en corte; cada ambiente lleva a sus obras.
  - en (Definido): Home page with a cutaway house; each room leads to its jobs.

- **captura-7-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-7-pantalla** (Definido): Proyectos
- **captura-7-accion** (Definido): las obras y los filtros
- **captura-7-medidas** (Definido): 1600 × 1000
- **captura-7-archivo** (Definido): captura-catalogo.png
- **captura-7-titulo** (máx. 28)
  - es (Definido): Catálogo
  - en (Definido): Catalog
- **captura-7-alternativo**
  - es (Definido): Catálogo con las obras y un filtro para cada ambiente.
  - en (Definido): Catalog with the jobs and a filter for each room.

- **captura-8-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-8-pantalla** (Definido): Empresas
- **captura-8-accion** (Definido): el inicio de la página
- **captura-8-medidas** (Definido): 1600 × 1000
- **captura-8-archivo** (Definido): captura-empresas.png
- **captura-8-titulo** (máx. 28)
  - es (Definido): Página para empresas
  - en (Definido): Page for companies
- **captura-8-alternativo**
  - es (Definido): Página para empresas, con el plano de tres departamentos.
  - en (Definido): Page for companies, with the floor plan of three apartments.

- **captura-9-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 4
- **captura-9-pantalla** (Definido): Cotizador, paso 3
- **captura-9-accion** (Definido): las opciones elegidas y el resumen
- **captura-9-medidas** (Definido): 1600 × 1000
- **captura-9-archivo** (Definido): captura-cotizador.png
- **captura-9-titulo** (máx. 28)
  - es (Definido): Preguntas del trabajo
  - en (Definido): Questions about the work
- **captura-9-alternativo**
  - es (Definido): Preguntas sobre una cocina y su resumen al lado, con datos de ejemplo.
  - en (Definido): Questions about a kitchen with the summary alongside, using sample data.

- **captura-10-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 4
- **captura-10-pantalla** (Definido): Cotizador, confirmación
- **captura-10-accion** (Definido): la solicitud enviada
- **captura-10-medidas** (Definido): 1600 × 1000
- **captura-10-archivo** (Definido): captura-enviada.png
- **captura-10-titulo** (máx. 28)
  - es (Definido): Pedido enviado
  - en (Definido): Request sent
- **captura-10-alternativo**
  - es (Definido): Mensaje que confirma el envío de un pedido de ejemplo, junto a su resumen.
  - en (Definido): Message confirming that a sample request was sent, next to its summary.

- **captura-11-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 5
- **captura-11-pantalla** (Definido): Cotizaciones
- **captura-11-accion** (Definido): los pedidos en distintos estados
- **captura-11-medidas** (Definido): 1080 × 2280
- **captura-11-archivo** (Definido): captura-app-cotizaciones.png
- **captura-11-titulo** (máx. 28)
  - es (Definido): Pedidos
  - en (Definido): Requests
- **captura-11-alternativo**
  - es (Definido): Pedidos de ejemplo en el celular, cada uno con su trabajo, distrito y estado.
  - en (Definido): Sample requests on a phone, each with its work, district and status.

- **captura-12-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 5
- **captura-12-pantalla** (Definido): Detalle de un pedido
- **captura-12-accion** (Definido): los botones y lo que necesita el cliente
- **captura-12-medidas** (Definido): 1080 × 2280
- **captura-12-archivo** (Definido): captura-app-cotizacion.png
- **captura-12-titulo** (máx. 28)
  - es (Definido): Detalle de un pedido
  - en (Definido): Request details
- **captura-12-alternativo**
  - es (Definido): Pedido de ejemplo con botones para escribir por WhatsApp o llamar.
  - en (Definido): Sample request with buttons to message on WhatsApp or to call.

## 7. Animaciones propias

- **animacion-cine** (Definido): una escalera y latas de pintura a los lados
- **animacion-orilla** (Definido): una casa en corte con los acabados a medio hacer, una escalera y latas; los pingüinos pintan y cargan cajas
- **animacion-suelo** (Definido): latas de pintura y muestras de color sobre el hielo
- **animacion-lamina** (Definido; solo principal): costa al atardecer con témpanos, pingüinos, una foca, una ballena y aves

## 8. Pendientes

Nada pendiente.

## 9. Historial del documento

- 2026-12-27: suma el enlace a su código
- 2026-12-25: aprobado por Sebastián. El resultado es lo que dijo el dueño al usar la app
- 2026-12-25: textos, mapa, 7 videos y 12 capturas definitivos. Las obras son las publicadas; los pedidos y sus clientes, inventados. Sin cifras: no hay ninguna medida
- 2026-12-25: videos y capturas sin tope, cada uno con su título
- 2026-12-25: se suman las capas de la arquitectura, con lo que ya decía el mapa
- 2026-12-24: antes de grabar, corregir en la web el título que corta la palabra "Construimos"
- 2026-12-24: se crea el documento con lo decidido y con los textos del prototipo como referencia
