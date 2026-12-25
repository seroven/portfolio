# SEIMA

## 1. Resumen

- **id** (Definido): seima
- **nombre** (Definido): SEIMA
- **tipo** (Definido; opciones: principal, secundario): principal
- **orden** (Definido; número): 4
- **ambiente** (Definido; opciones: día, hielo blanco, ventisca, atardecer, noche): atardecer
- **plataforma** (Definido; opciones: web, móvil, web y móvil): web y móvil
- **situacion** (Por afinar; opciones: en producción, en beta, en desarrollo, retirado): en producción
- **procedencia**
  - es (Por afinar): Negocio familiar
  - en (Falta):
- **rol**
  - es (Por afinar): De punta a punta
  - en (Falta):
- **tecnologias** (Por afinar; de 1 a 4, separadas por comas): Astro, React, Express, PostgreSQL

### Enlaces (de 0 a 3)

- **enlace-1-tipo** (Definido; opciones: web, android, ios, repositorio): web
- **enlace-1-url** (Definido): https://seima.com.pe

## 2. Permisos y límites

- **permiso** (Por afinar; opciones: no hace falta, concedido, pendiente): no hace falta
- **se-puede-mostrar** (Definido): la web pública y su enlace
- **no-debe-aparecer** (Falta):
- **datos-ficticios** (Definido; opciones: sí, no): no

## 3. Textos de la ficha

**Total de la ficha:** máx. 250 palabras por idioma, o 350 si es principal, sumando las secciones 3, 4 y 5.

- **frase** (máx. 90)
  - es (Por afinar): Web y app para un negocio de servicios generales, el de mi papá.
  - en (Falta):
- **problema** (máx. 220)
  - es (Por afinar): El negocio necesitaba mostrar sus obras, pero las fotos nunca me llegaban. Una web que dependiera de mí se iba a quedar vieja.
  - en (Falta):
- **resultado** (máx. 180)
  - es (Por afinar): Mi papá subió solo su primera obra y dice que es tan fácil como publicar en Facebook.
  - en (Falta):

### Lo que decidí (de 2 a 3)

- **decision-1-titulo** (máx. 35)
  - es (Por afinar): Que no dependa de mí
  - en (Falta):
- **decision-1-texto** (máx. 110)
  - es (Por afinar): Mi papá tiene su propia app y publica cada obra sin ayuda.
  - en (Falta):

- **decision-2-titulo** (máx. 35)
  - es (Por afinar): Web rápida
  - en (Falta):
- **decision-2-texto** (máx. 110)
  - es (Por afinar): Astro, con React solo donde hay interacción.
  - en (Falta):

- **decision-3-titulo** (máx. 35)
  - es (Por afinar): Publicación automática
  - en (Falta):
- **decision-3-texto** (máx. 110)
  - es (Por afinar): Lo que sube en la app dispara el despliegue de la web.
  - en (Falta):

### Cómo se usa (de 3 a 5; secundario, 3)

- **funcion-1-titulo** (máx. 30)
  - es (Por afinar): Catálogo de obras
  - en (Falta):
- **funcion-1-texto** (máx. 90)
  - es (Por afinar): Cada trabajo con sus fotos, para personas y para empresas.
  - en (Falta):

- **funcion-2-titulo** (máx. 30)
  - es (Por afinar): Publicar una obra
  - en (Falta):
- **funcion-2-texto** (máx. 90)
  - es (Por afinar): Título, categoría y fotos. Nada más.
  - en (Falta):

- **funcion-3-titulo** (máx. 30)
  - es (Por afinar): Cotizador guiado
  - en (Falta):
- **funcion-3-texto** (máx. 90)
  - es (Por afinar): El cliente arma su pedido paso a paso en vez de llenar un formulario.
  - en (Falta):

## 4. Números

### Cifras (de 2 a 3, opcional)

## 5. Mapa del sistema

### Capas

- **capa-interfaz** (Por afinar): App para subir obras y web pública en Astro y React
- **capa-logica** (Por afinar): API en Express
- **capa-datos** (Por afinar): PostgreSQL, y las fotos en Cloudinary
- **capa-ia** (Falta):
- **capa-externos** (Falta):
- **capa-despliegue** (Por afinar): Render vuelve a construir la web; Cloudflare la entrega

### Islas (de 3 a 7)

- **isla-1-id** (Por afinar): app
- **isla-1-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): mobile
- **isla-1-nombre** (máx. 20)
  - es (Por afinar): App de mi papá
  - en (Falta):
- **isla-1-tecnologia** (máx. 28)
  - es (Falta):
  - en (Falta):
- **isla-1-funcion** (máx. 70)
  - es (Por afinar): Título, categoría y fotos de la obra. Nada más.
  - en (Falta):

- **isla-2-id** (Por afinar): api
- **isla-2-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): api
- **isla-2-nombre** (máx. 20)
  - es (Por afinar): API
  - en (Falta):
- **isla-2-tecnologia** (máx. 28)
  - es (Por afinar): Express
  - en (Falta):
- **isla-2-funcion** (máx. 70)
  - es (Por afinar): Recibe la obra y la reparte a cada lugar.
  - en (Falta):

- **isla-3-id** (Por afinar): db
- **isla-3-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): db
- **isla-3-nombre** (máx. 20)
  - es (Por afinar): Base de datos
  - en (Falta):
- **isla-3-tecnologia** (máx. 28)
  - es (Por afinar): PostgreSQL
  - en (Falta):
- **isla-3-funcion** (máx. 70)
  - es (Por afinar): Guarda los datos de cada obra.
  - en (Falta):

- **isla-4-id** (Por afinar): fot
- **isla-4-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): photos
- **isla-4-nombre** (máx. 20)
  - es (Por afinar): Fotos
  - en (Falta):
- **isla-4-tecnologia** (máx. 28)
  - es (Por afinar): Cloudinary
  - en (Falta):
- **isla-4-funcion** (máx. 70)
  - es (Por afinar): Guarda las imágenes y las entrega en el tamaño justo.
  - en (Falta):

- **isla-5-id** (Por afinar): ren
- **isla-5-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): crane
- **isla-5-nombre** (máx. 20)
  - es (Por afinar): Publicación
  - en (Falta):
- **isla-5-tecnologia** (máx. 28)
  - es (Por afinar): Render
  - en (Falta):
- **isla-5-funcion** (máx. 70)
  - es (Por afinar): Vuelve a construir la web cuando hay una obra nueva.
  - en (Falta):

- **isla-6-id** (Por afinar): web
- **isla-6-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): web
- **isla-6-nombre** (máx. 20)
  - es (Por afinar): Web pública
  - en (Falta):
- **isla-6-tecnologia** (máx. 28)
  - es (Por afinar): Astro · React · Cloudflare
  - en (Falta):
- **isla-6-funcion** (máx. 70)
  - es (Por afinar): Carga rápido porque sale ya construida.
  - en (Falta):

### Pasos (de 3 a 4)

- **paso-1-texto** (máx. 50)
  - es (Por afinar): Mi papá sube la obra desde su app.
  - en (Falta):
- **paso-1-ruta** (Por afinar; ruta): app > api

- **paso-2-texto** (máx. 50)
  - es (Por afinar): La API guarda los datos y las fotos.
  - en (Falta):
- **paso-2-ruta** (Por afinar; ruta): api > db, api > fot

- **paso-3-texto** (máx. 50)
  - es (Por afinar): Le avisa a Render que hay algo nuevo.
  - en (Falta):
- **paso-3-ruta** (Por afinar; ruta): api > ren

- **paso-4-texto** (máx. 50)
  - es (Por afinar): La web se actualiza sola, sin mi ayuda.
  - en (Falta):
- **paso-4-ruta** (Por afinar; ruta): ren > web

## 6. Medios

### Videos (1 o más)

- **video-1-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-1-pantalla** (Falta):
- **video-1-accion** (Falta):
- **video-1-medidas** (Definido): 1280 × 800
- **video-1-archivo** (Falta):
- **video-1-titulo** (máx. 22)
  - es (Falta):
  - en (Falta):
- **video-1-alternativo**
  - es (Falta):
  - en (Falta):

- **video-2-plataforma** (Definido; opciones: navegador, celular): celular
- **video-2-pantalla** (Falta):
- **video-2-accion** (Falta):
- **video-2-medidas** (Definido): 1080 × 2280
- **video-2-archivo** (Falta):
- **video-2-titulo** (máx. 22)
  - es (Falta):
  - en (Falta):
- **video-2-alternativo**
  - es (Falta):
  - en (Falta):

### Capturas (3 o más)

- **captura-1-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-1-pantalla** (Por afinar): Página de proyectos
- **captura-1-accion** (Falta):
- **captura-1-medidas** (Definido): 1600 × 1000
- **captura-1-archivo** (Falta):
- **captura-1-titulo** (máx. 28)
  - es (Por afinar): Página de proyectos
  - en (Falta):
- **captura-1-alternativo**
  - es (Falta):
  - en (Falta):

- **captura-2-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-2-pantalla** (Por afinar): Nueva obra
- **captura-2-accion** (Falta):
- **captura-2-medidas** (Definido): 1080 × 2280
- **captura-2-archivo** (Falta):
- **captura-2-titulo** (máx. 28)
  - es (Por afinar): Nueva obra
  - en (Falta):
- **captura-2-alternativo**
  - es (Falta):
  - en (Falta):

- **captura-3-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-3-pantalla** (Por afinar): Cotizador
- **captura-3-accion** (Falta):
- **captura-3-medidas** (Definido): 1600 × 1000
- **captura-3-archivo** (Falta):
- **captura-3-titulo** (máx. 28)
  - es (Por afinar): Cotizador
  - en (Falta):
- **captura-3-alternativo**
  - es (Falta):
  - en (Falta):

## 7. Animaciones propias

- **animacion-cine** (Definido): una escalera y latas de pintura a los lados
- **animacion-orilla** (Definido): una casa en corte con los acabados a medio hacer, una escalera y latas; los pingüinos pintan y cargan cajas
- **animacion-suelo** (Definido): latas de pintura y muestras de color sobre el hielo
- **animacion-lamina** (Definido; solo principal): costa al atardecer con témpanos, pingüinos, una foca, una ballena y aves

## 8. Pendientes

- **Falta, Permisos y límites:** `no-debe-aparecer`
- **Falta, Mapa del sistema:** `capa-ia`, `capa-externos`, `isla-1-tecnologia`
- **Falta, Medios:** `video-1-pantalla`, `video-1-accion`, `video-1-archivo`, `video-1-titulo`, `video-1-alternativo`, `video-2-pantalla`, `video-2-accion`, `video-2-archivo`, `video-2-titulo`, `video-2-alternativo`, `captura-1-accion`, `captura-1-archivo`, `captura-1-alternativo`, `captura-2-accion`, `captura-2-archivo`, `captura-2-alternativo`, `captura-3-accion`, `captura-3-archivo`, `captura-3-alternativo`
- **Por afinar, Resumen:** `situacion`, `procedencia`, `rol`, `tecnologias`
- **Por afinar, Permisos y límites:** `permiso`
- **Por afinar, Textos de la ficha:** `frase`, `problema`, `resultado`, `decision-1-titulo`, `decision-1-texto`, `decision-2-titulo`, `decision-2-texto`, `decision-3-titulo`, `decision-3-texto`, `funcion-1-titulo`, `funcion-1-texto`, `funcion-2-titulo`, `funcion-2-texto`, `funcion-3-titulo`, `funcion-3-texto`
- **Por afinar, Mapa del sistema:** `capa-interfaz`, `capa-logica`, `capa-datos`, `capa-despliegue`, `isla-1-id`, `isla-1-pieza`, `isla-1-nombre`, `isla-1-funcion`, `isla-2-id`, `isla-2-pieza`, `isla-2-nombre`, `isla-2-tecnologia`, `isla-2-funcion`, `isla-3-id`, `isla-3-pieza`, `isla-3-nombre`, `isla-3-tecnologia`, `isla-3-funcion`, `isla-4-id`, `isla-4-pieza`, `isla-4-nombre`, `isla-4-tecnologia`, `isla-4-funcion`, `isla-5-id`, `isla-5-pieza`, `isla-5-nombre`, `isla-5-tecnologia`, `isla-5-funcion`, `isla-6-id`, `isla-6-pieza`, `isla-6-nombre`, `isla-6-tecnologia`, `isla-6-funcion`, `paso-1-texto`, `paso-1-ruta`, `paso-2-texto`, `paso-2-ruta`, `paso-3-texto`, `paso-3-ruta`, `paso-4-texto`, `paso-4-ruta`
- **Por afinar, Medios:** `captura-1-pantalla`, `captura-1-titulo`, `captura-2-pantalla`, `captura-2-titulo`, `captura-3-pantalla`, `captura-3-titulo`
- **Falta traducir:** 41 textos

## 9. Historial del documento

- 2026-12-25: videos y capturas sin tope, cada uno con su título
- 2026-12-25: se suman las capas de la arquitectura, con lo que ya decía el mapa
- 2026-12-24: antes de grabar, corregir en la web el título que corta la palabra "Construimos"
- 2026-12-24: se crea el documento con lo decidido y con los textos del prototipo como referencia
