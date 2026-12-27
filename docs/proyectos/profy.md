# Profy

## 1. Resumen

- **id** (Definido): profy
- **nombre** (Definido): Profy
- **tipo** (Definido; opciones: principal, secundario): secundario
- **orden** (Definido; número): 7
- **ambiente** (Definido; opciones: día, hielo blanco, ventisca, atardecer, noche): atardecer
- **plataforma** (Definido; opciones: web, móvil, web y móvil): móvil
- **situacion** (Definido; opciones: en producción, en beta, en desarrollo, retirado): en producción
- **procedencia**
  - es (Definido): Personal
  - en (Definido): Personal
- **rol** (Definido; opciones: desarrollador fullstack, arquitecto y desarrollador fullstack, fundador y desarrollador fullstack): desarrollador fullstack
- **tecnologias** (Definido; de 1 a 4, separadas por comas): Flutter, Riverpod, SQLite

### Enlaces (de 0 a 3)

- **enlace-1-tipo** (Definido; opciones: web, android, ios, repositorio): repositorio
- **enlace-1-url** (Definido): https://github.com/seroven/profy/tree/staging

## 2. Permisos y límites

- **permiso** (Definido; opciones: no hace falta, concedido, pendiente): no hace falta
- **se-puede-mostrar** (Definido): toda la aplicación, con empresa, clientes, trabajos y montos inventados
- **no-debe-aparecer** (Definido): datos reales de clientes ni de quien la usa
- **datos-ficticios** (Definido; opciones: sí, no): sí

## 3. Textos de la ficha

**Total de la ficha:** máx. 250 palabras por idioma, o 350 si es principal, sumando las secciones 3, 4 y 5.

- **frase** (máx. 90)
  - es (Definido): Proformas armadas en el celular y entregadas en un PDF presentable.
  - en (Definido): Quotes built on the phone and delivered as a polished PDF.
- **problema** (máx. 220)
  - es (Definido): Mi padre mostraba sus cotizaciones en el bloc de notas. Necesitaba una forma sencilla de armarlas y algo presentable para sus clientes.
  - en (Definido): My father used to show his quotes in a notes app. He needed a simple way to build them and something presentable for his clients.
- **resultado** (máx. 180)
  - es (Definido): Mi padre la usa actualmente: arma sus proformas en el celular y las entrega en PDF. Ya no tiene que mostrarlas en el bloc de notas.
  - en (Definido): My father uses it today. He builds his quotes on his phone and delivers them as PDFs. He no longer has to show them in a notes app.

### Lo que decidí (de 2 a 3)

- **decision-1-titulo** (máx. 35)
  - es (Definido): Un documento por bloques
  - en (Definido): A document made of blocks
- **decision-1-texto** (máx. 110)
  - es (Definido): Tablas, textos, contacto y medios de pago se agregan y ordenan según cada trabajo.
  - en (Definido): Tables, texts, contact and payment details are added and arranged to fit each job.

- **decision-2-titulo** (máx. 35)
  - es (Definido): Todo en el celular
  - en (Definido): Everything on the phone
- **decision-2-texto** (máx. 110)
  - es (Definido): Funciona sin internet y sin servidor: los datos se guardan en el propio teléfono.
  - en (Definido): No internet, no server: the data stays on the phone.

- **decision-3-titulo** (máx. 35)
  - es (Definido): La app enseña a usarla
  - en (Definido): The app teaches itself
- **decision-3-texto** (máx. 110)
  - es (Definido): Una guía propia acompaña la primera proforma y resalta qué tocar en cada paso.
  - en (Definido): A built-in guide walks through the first quote and highlights what to tap at each step.

### Cómo se usa (de 3 a 5; secundario, 3)

- **funcion-1-titulo** (máx. 30)
  - es (Definido): Armar la proforma
  - en (Definido): Build the quote
- **funcion-1-texto** (máx. 90)
  - es (Definido): Se agregan trabajos con cantidad y precio, y la app suma y descuenta sola.
  - en (Definido): Add jobs with quantity and price, and the app handles totals and discounts.

- **funcion-2-titulo** (máx. 30)
  - es (Definido): Reutilizar plantillas
  - en (Definido): Reuse templates
- **funcion-2-texto** (máx. 90)
  - es (Definido): Los trabajos que se repiten empiezan con el documento ya armado.
  - en (Definido): Recurring jobs start from a document that is already built.

- **funcion-3-titulo** (máx. 30)
  - es (Definido): Entregar el PDF
  - en (Definido): Deliver the PDF
- **funcion-3-texto** (máx. 90)
  - es (Definido): Sale con logo, tabla, condiciones y medios de pago, listo para compartir.
  - en (Definido): It comes with logo, table, terms and payment details, ready to share.

## 4. Números

### Cifras (de 2 a 3, opcional)

## 5. Mapa del sistema

### Capas

- **capa-interfaz** (Definido): App móvil en Flutter, con Riverpod para el estado
- **capa-logica** (Definido): El cálculo de sumas y descuentos y la creación del PDF, dentro de la misma app
- **capa-datos** (Definido): SQLite en el teléfono, con Drift
- **capa-ia** (Definido): No tiene: no hace falta para armar una proforma
- **capa-externos** (Definido): No tiene: funciona sin internet
- **capa-despliegue** (Definido): No tiene: no está en ninguna tienda

### Islas (de 3 a 7)

- **isla-1-id** (Definido): app
- **isla-1-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): mobile
- **isla-1-nombre** (máx. 20)
  - es (Definido): App
  - en (Definido): App
- **isla-1-tecnologia** (máx. 28)
  - es (Definido): Flutter
  - en (Definido): Flutter
- **isla-1-funcion** (máx. 70)
  - es (Definido): La lista de proformas, las plantillas y los ajustes.
  - en (Definido): The list of quotes, the templates and the settings.

- **isla-2-id** (Definido): edi
- **isla-2-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): form
- **isla-2-nombre** (máx. 20)
  - es (Definido): Editor
  - en (Definido): Editor
- **isla-2-tecnologia** (máx. 28)
  - es (Definido): Riverpod
  - en (Definido): Riverpod
- **isla-2-funcion** (máx. 70)
  - es (Definido): Arma el documento por bloques y guarda cada cambio.
  - en (Definido): Builds the document in blocks and saves every change.

- **isla-3-id** (Definido): cal
- **isla-3-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): rules
- **isla-3-nombre** (máx. 20)
  - es (Definido): Cálculo
  - en (Definido): Totals
- **isla-3-tecnologia** (máx. 28)
  - es (Definido): Dart
  - en (Definido): Dart
- **isla-3-funcion** (máx. 70)
  - es (Definido): Suma por sección y por tabla, y aplica los descuentos.
  - en (Definido): Adds up each section and table, and applies discounts.

- **isla-4-id** (Definido): db
- **isla-4-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): db
- **isla-4-nombre** (máx. 20)
  - es (Definido): Base local
  - en (Definido): Local database
- **isla-4-tecnologia** (máx. 28)
  - es (Definido): SQLite · Drift
  - en (Definido): SQLite · Drift
- **isla-4-funcion** (máx. 70)
  - es (Definido): Todo queda guardado en el teléfono, sin servidor.
  - en (Definido): Everything is stored on the phone.

- **isla-5-id** (Definido): doc
- **isla-5-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): doc
- **isla-5-nombre** (máx. 20)
  - es (Definido): Proforma en PDF
  - en (Definido): PDF quote
- **isla-5-tecnologia** (máx. 28)
  - es (Definido): Dart
  - en (Definido): Dart
- **isla-5-funcion** (máx. 70)
  - es (Definido): Reúne tabla, condiciones, contacto y medios de pago.
  - en (Definido): Table, terms, contact and payment details together.

### Pasos (de 3 a 4)

- **paso-1-texto** (máx. 50)
  - es (Definido): Eliges una plantilla o empiezas en blanco.
  - en (Definido): You pick a template or start from scratch.
- **paso-1-ruta** (Definido; ruta): app > edi

- **paso-2-texto** (máx. 50)
  - es (Definido): Agregas trabajos y la app calcula el total.
  - en (Definido): You add jobs and the app works out the total.
- **paso-2-ruta** (Definido; ruta): edi > cal

- **paso-3-texto** (máx. 50)
  - es (Definido): Cada cambio se guarda en el teléfono.
  - en (Definido): Every change is saved on the phone.
- **paso-3-ruta** (Definido; ruta): edi > db

- **paso-4-texto** (máx. 50)
  - es (Definido): La proforma sale en PDF, lista para el cliente.
  - en (Definido): The quote comes out as a PDF for the client.
- **paso-4-ruta** (Definido; ruta): db > doc

## 6. Medios

### Videos (1 o más)

- **video-1-plataforma** (Definido; opciones: navegador, celular): celular
- **video-1-pantalla** (Definido): Editor
- **video-1-accion** (Definido): agrega un trabajo y cambia el total
- **video-1-medidas** (Definido): 1080 × 2280
- **video-1-archivo** (Definido): armar.mp4
- **video-1-titulo** (máx. 22)
  - es (Definido): Agregar un trabajo
  - en (Definido): Add a job
- **video-1-alternativo**
  - es (Definido): Se agrega la pintura de un techo con su cantidad y precio, y el subtotal se actualiza solo.
  - en (Definido): A ceiling paint job is added with its quantity and price, and the subtotal updates by itself.

- **video-2-plataforma** (Definido; opciones: navegador, celular): celular
- **video-2-pantalla** (Definido): Vista previa
- **video-2-accion** (Definido): exporta una proforma terminada
- **video-2-medidas** (Definido): 1080 × 2280
- **video-2-archivo** (Definido): pdf.mp4
- **video-2-titulo** (máx. 22)
  - es (Definido): De la app al PDF
  - en (Definido): From app to PDF
- **video-2-alternativo**
  - es (Definido): Una proforma terminada se exporta y aparece el PDF con logo, tabla, condiciones y medios de pago.
  - en (Definido): A finished quote is exported and the PDF appears with logo, table, terms and payment details.

- **video-3-plataforma** (Definido; opciones: navegador, celular): celular
- **video-3-pantalla** (Definido): Nueva proforma
- **video-3-accion** (Definido): empieza con una plantilla
- **video-3-medidas** (Definido): 1080 × 2280
- **video-3-archivo** (Definido): plantilla.mp4
- **video-3-titulo** (máx. 22)
  - es (Definido): Con una plantilla
  - en (Definido): From a template
- **video-3-alternativo**
  - es (Definido): Se elige una plantilla de pintura, se escribe el cliente y el documento ya viene con sus trabajos y totales.
  - en (Definido): A painting template is chosen, the client is typed in, and the document already has its jobs and totals.

- **video-4-plataforma** (Definido; opciones: navegador, celular): celular
- **video-4-pantalla** (Definido): Guía inicial
- **video-4-accion** (Definido): sigue los primeros pasos
- **video-4-medidas** (Definido): 1080 × 2280
- **video-4-archivo** (Definido): guia.mp4
- **video-4-titulo** (máx. 22)
  - es (Definido): La primera proforma
  - en (Definido): The first quote
- **video-4-alternativo**
  - es (Definido): La guía da la bienvenida y resalta dónde tocar para crear la primera proforma.
  - en (Definido): The guide says hello and highlights where to tap to create the first quote.

### Capturas (3 o más)

- **captura-1-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-1-pantalla** (Definido): Datos del ítem
- **captura-1-accion** (Definido): trabajo con cantidad, unidad y precio
- **captura-1-medidas** (Definido): 1080 × 2280
- **captura-1-archivo** (Definido): captura-item.png
- **captura-1-titulo** (máx. 28)
  - es (Definido): Un trabajo
  - en (Definido): A job
- **captura-1-alternativo**
  - es (Definido): Hoja para llenar un trabajo, con cantidad, unidad, precio y el total en vivo.
  - en (Definido): Sheet for a job, with quantity, unit, price and a live total.

- **captura-2-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-2-pantalla** (Definido): Editor
- **captura-2-accion** (Definido): tabla con secciones
- **captura-2-medidas** (Definido): 1080 × 2280
- **captura-2-archivo** (Definido): captura-editor.png
- **captura-2-titulo** (máx. 28)
  - es (Definido): La tabla de trabajos
  - en (Definido): The jobs table
- **captura-2-alternativo**
  - es (Definido): Editor con una tabla de pintura y acabados dividida por ambientes, cada uno con su suma.
  - en (Definido): Editor with a painting table split by area, each one with its own sum.

- **captura-3-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-3-pantalla** (Definido): Editor
- **captura-3-accion** (Definido): total, descuento y suma neta
- **captura-3-medidas** (Definido): 1080 × 2280
- **captura-3-archivo** (Definido): captura-totales.png
- **captura-3-titulo** (máx. 28)
  - es (Definido): Total y descuento
  - en (Definido): Total and discount
- **captura-3-alternativo**
  - es (Definido): El total de la tabla, un descuento por pronto pago y el monto final a pagar.
  - en (Definido): The table total, an early payment discount and the final amount due.

- **captura-4-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-4-pantalla** (Definido): Editor
- **captura-4-accion** (Definido): tipos de bloque
- **captura-4-medidas** (Definido): 1080 × 2280
- **captura-4-archivo** (Definido): captura-bloques.png
- **captura-4-titulo** (máx. 28)
  - es (Definido): Tipos de bloque
  - en (Definido): Block types
- **captura-4-alternativo**
  - es (Definido): El documento con su contacto y medios de pago, y la lista para sumarle una tabla o un texto.
  - en (Definido): The document with its contact and payment details, and the list to add a table or a text.

- **captura-5-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-5-pantalla** (Definido): Guía inicial
- **captura-5-accion** (Definido): paso 4 de 16
- **captura-5-medidas** (Definido): 1080 × 2280
- **captura-5-archivo** (Definido): captura-guia.png
- **captura-5-titulo** (máx. 28)
  - es (Definido): La guía paso a paso
  - en (Definido): The step-by-step guide
- **captura-5-alternativo**
  - es (Definido): La guía oscurece la pantalla y resalta la opción que toca elegir.
  - en (Definido): The guide dims the screen and highlights the option to choose.

- **captura-6-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-6-pantalla** (Definido): Plantillas
- **captura-6-accion** (Definido): lista
- **captura-6-medidas** (Definido): 1080 × 2280
- **captura-6-archivo** (Definido): captura-plantillas.png
- **captura-6-titulo** (máx. 28)
  - es (Definido): Las plantillas
  - en (Definido): The templates
- **captura-6-alternativo**
  - es (Definido): Tres plantillas guardadas: pintura interior, drywall por ambiente, y condiciones y pagos.
  - en (Definido): Three saved templates: interior painting, drywall by area, and terms and payments.

- **captura-7-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-7-pantalla** (Definido): Nueva proforma
- **captura-7-accion** (Definido): elegir plantilla
- **captura-7-medidas** (Definido): 1080 × 2280
- **captura-7-archivo** (Definido): captura-selector.png
- **captura-7-titulo** (máx. 28)
  - es (Definido): Con qué empezar
  - en (Definido): Where to start
- **captura-7-alternativo**
  - es (Definido): Al crear una proforma se elige empezar en blanco o con una plantilla.
  - en (Definido): A new quote can start blank or from a template.

- **captura-8-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-8-pantalla** (Definido): Vista previa
- **captura-8-accion** (Definido): PDF listo
- **captura-8-medidas** (Definido): 1080 × 2280
- **captura-8-archivo** (Definido): captura-pdf.png
- **captura-8-titulo** (máx. 28)
  - es (Definido): La proforma en PDF
  - en (Definido): The PDF quote
- **captura-8-alternativo**
  - es (Definido): El PDF de una proforma, con logo, cliente, tabla, condiciones, contacto y medios de pago.
  - en (Definido): The PDF of a quote, with logo, client, table, terms, contact and payment details.

- **captura-9-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-9-pantalla** (Definido): Proforma terminada
- **captura-9-accion** (Definido): exportar o reabrir
- **captura-9-medidas** (Definido): 1080 × 2280
- **captura-9-archivo** (Definido): captura-terminada.png
- **captura-9-titulo** (máx. 28)
  - es (Definido): Lista para exportar
  - en (Definido): Ready to export
- **captura-9-alternativo**
  - es (Definido): Una proforma terminada, con los botones para exportar el PDF o volver a editarla.
  - en (Definido): A finished quote, with buttons to export the PDF or edit it again.

- **captura-10-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-10-pantalla** (Definido): Proformas
- **captura-10-accion** (Definido): borradores y terminadas
- **captura-10-medidas** (Definido): 1080 × 2280
- **captura-10-archivo** (Definido): captura-lista.png
- **captura-10-titulo** (máx. 28)
  - es (Definido): Todas las proformas
  - en (Definido): All the quotes
- **captura-10-alternativo**
  - es (Definido): Lista de proformas de clientes inventados, en borrador o terminadas.
  - en (Definido): List of quotes for made-up clients, either drafts or finished.

## 7. Animaciones propias

- **animacion-cine** (Definido): hojas que vuelan de una pila y un sello que golpea
- **animacion-orilla** (Definido): una imprenta donde entran piezas de formulario y sale la proforma; los pingüinos cargan y reciben
- **animacion-suelo** (Definido): el papel continuo de las proformas

## 8. Pendientes

Nada pendiente.

## 9. Historial del documento

- 2026-12-27: suma el enlace a su código
- 2026-12-26: textos en los dos idiomas, mapa, 4 videos y 10 capturas, comprobados en su código. Pasa de web a móvil: es una app de Flutter que guarda todo en el teléfono. Sin cifras ni enlace. Medios hechos con su aplicación en un emulador, con empresa, clientes y montos inventados. No se cuentan los comprobantes, que siguen en desarrollo
- 2026-12-25: videos y capturas sin tope, cada uno con su título
- 2026-12-25: se suman las capas de la arquitectura, con lo que ya decía el mapa
- 2026-12-24: se crea el documento con lo decidido y con los textos del prototipo como referencia
