# EPLA

## 1. Resumen

- **id** (Definido): epla
- **nombre** (Definido): EPLA
- **tipo** (Definido; opciones: principal, secundario): principal
- **orden** (Definido; número): 1
- **ambiente** (Definido; opciones: día, hielo blanco, ventisca, atardecer, noche): día
- **plataforma** (Definido; opciones: web, móvil, web y móvil): web y móvil
- **situacion** (Por afinar; opciones: en producción, en beta, en desarrollo, retirado): en producción
- **procedencia**
  - es (Definido): Grupo Flesan
  - en (Definido): Grupo Flesan
- **rol**
  - es (Por afinar): Desarrollo completo
  - en (Falta):
- **tecnologias** (Por afinar; de 1 a 4, separadas por comas): Flutter, WhatsApp

### Enlaces (de 0 a 3)

## 2. Permisos y límites

- **permiso** (Definido; opciones: no hace falta, concedido, pendiente): concedido
- **se-puede-mostrar** (Definido): videos e imágenes con datos ficticios, y las cifras que ya están en el CV
- **no-debe-aparecer** (Definido): enlaces de ningún tipo, tampoco a las tiendas de aplicaciones; nombres de personas y de obras, montos y direcciones internas; detalles de seguridad o de infraestructura
- **datos-ficticios** (Definido; opciones: sí, no): sí

## 3. Textos de la ficha

**Total de la ficha:** máx. 250 palabras por idioma, sumando las secciones 3, 4 y 5.

- **frase** (máx. 90)
  - es (Por afinar): Gestión de riesgos en obra para una constructora.
  - en (Falta):
- **problema** (máx. 220)
  - es (Por afinar): Seguridad y Salud registraba los riesgos de cada obra en Excel, y las cargas pesadas de información tomaban de 2 a 3 minutos.
  - en (Falta):
- **resultado** (máx. 180)
  - es (Por afinar): La plataforma reemplazó el Excel. La primera versión funcional de la app estuvo lista en un día.
  - en (Falta):

### Lo que decidí (de 2 a 3)

- **decision-1-titulo** (máx. 35)
  - es (Por afinar): Reportar donde ocurre el riesgo
  - en (Falta):
- **decision-1-texto** (máx. 110)
  - es (Por afinar): Una app en Flutter, publicada en Android e iOS, para registrar desde la obra.
  - en (Falta):

- **decision-2-titulo** (máx. 35)
  - es (Por afinar): Aceptar un simple mensaje
  - en (Falta):
- **decision-2-texto** (máx. 110)
  - es (Por afinar): Un bot de IA en WhatsApp registra y clasifica los reportes automáticamente.
  - en (Falta):

- **decision-3-titulo** (máx. 35)
  - es (Por afinar): Quitar la espera
  - en (Falta):
- **decision-3-texto** (máx. 110)
  - es (Por afinar): Optimicé las cargas pesadas hasta dejarlas en segundos.
  - en (Falta):

### Cómo se usa (de 3 a 3)

- **funcion-1-titulo** (máx. 30)
  - es (Por afinar): Todos los reportes en un lugar
  - en (Falta):
- **funcion-1-texto** (máx. 90)
  - es (Por afinar): Seguridad y Salud ve cada obra, su riesgo y su estado sin abrir un Excel.
  - en (Falta):

- **funcion-2-titulo** (máx. 30)
  - es (Por afinar): Un reporte en pocos pasos
  - en (Falta):
- **funcion-2-texto** (máx. 90)
  - es (Por afinar): Obra, tipo de riesgo y foto, desde el celular.
  - en (Falta):

- **funcion-3-titulo** (máx. 30)
  - es (Por afinar): El bot de WhatsApp
  - en (Falta):
- **funcion-3-texto** (máx. 90)
  - es (Por afinar): Escribes lo que viste y el bot lo convierte en un reporte clasificado.
  - en (Falta):

## 4. Números

### Cifras (de 2 a 3, opcional)

- **numero-1-cifra**
  - es (Por afinar): 3.000
  - en (Falta):
- **numero-1-texto** (máx. 50)
  - es (Por afinar): usuarios
  - en (Falta):
- **numero-1-fuente** (Por afinar): CV

- **numero-2-cifra**
  - es (Por afinar): ~5.000
  - en (Falta):
- **numero-2-texto** (máx. 50)
  - es (Por afinar): reportes al mes
  - en (Falta):
- **numero-2-fuente** (Por afinar): CV

- **numero-3-cifra**
  - es (Por afinar): 2–3 s
  - en (Falta):
- **numero-3-texto** (máx. 50)
  - es (Por afinar): en cargas que tomaban de 2 a 3 minutos
  - en (Falta):
- **numero-3-fuente** (Por afinar): CV

## 5. Mapa del sistema

### Capas

- **capa-interfaz** (Por afinar): App móvil en Flutter y panel web
- **capa-logica** (Por afinar): API que reúne los reportes de la app y del bot
- **capa-datos** (Por afinar): Base de datos con cada reporte
- **capa-ia** (Por afinar): Clasificador que asigna el tipo de riesgo
- **capa-externos** (Por afinar): WhatsApp
- **capa-despliegue** (Falta):

### Islas (de 3 a 7)

- **isla-1-id** (Por afinar): app
- **isla-1-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): mobile
- **isla-1-nombre** (máx. 20)
  - es (Por afinar): App móvil
  - en (Falta):
- **isla-1-tecnologia** (máx. 28)
  - es (Por afinar): Flutter · Android e iOS
  - en (Falta):
- **isla-1-funcion** (máx. 70)
  - es (Por afinar): Se registra el riesgo con su obra, su tipo y una foto.
  - en (Falta):

- **isla-2-id** (Por afinar): bot
- **isla-2-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): chat
- **isla-2-nombre** (máx. 20)
  - es (Por afinar): Bot de WhatsApp
  - en (Falta):
- **isla-2-tecnologia** (máx. 28)
  - es (Por afinar): WhatsApp
  - en (Falta):
- **isla-2-funcion** (máx. 70)
  - es (Por afinar): Recibe el reporte como un mensaje cualquiera.
  - en (Falta):

- **isla-3-id** (Por afinar): ia
- **isla-3-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): ai
- **isla-3-nombre** (máx. 20)
  - es (Por afinar): Clasificador
  - en (Falta):
- **isla-3-tecnologia** (máx. 28)
  - es (Por afinar): IA
  - en (Falta):
- **isla-3-funcion** (máx. 70)
  - es (Por afinar): Entiende el mensaje y le asigna un tipo de riesgo.
  - en (Falta):

- **isla-4-id** (Por afinar): api
- **isla-4-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): api
- **isla-4-nombre** (máx. 20)
  - es (Por afinar): API de EPLA
  - en (Falta):
- **isla-4-tecnologia** (máx. 28)
  - es (Falta):
  - en (Falta):
- **isla-4-funcion** (máx. 70)
  - es (Por afinar): Reúne los reportes que llegan de la app y del bot.
  - en (Falta):

- **isla-5-id** (Por afinar): db
- **isla-5-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): db
- **isla-5-nombre** (máx. 20)
  - es (Por afinar): Base de datos
  - en (Falta):
- **isla-5-tecnologia** (máx. 28)
  - es (Falta):
  - en (Falta):
- **isla-5-funcion** (máx. 70)
  - es (Por afinar): Guarda cada reporte con su obra y su estado.
  - en (Falta):

- **isla-6-id** (Por afinar): web
- **isla-6-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): web
- **isla-6-nombre** (máx. 20)
  - es (Por afinar): Panel web
  - en (Falta):
- **isla-6-tecnologia** (máx. 28)
  - es (Falta):
  - en (Falta):
- **isla-6-funcion** (máx. 70)
  - es (Por afinar): Seguridad y Salud revisa todas las obras en un lugar.
  - en (Falta):

### Pasos (de 3 a 4)

- **paso-1-texto** (máx. 50)
  - es (Por afinar): Se reporta desde la app o con un mensaje.
  - en (Falta):
- **paso-1-ruta** (Por afinar; ruta): app > api, bot > ia

- **paso-2-texto** (máx. 50)
  - es (Por afinar): La IA entiende el mensaje y lo clasifica.
  - en (Falta):
- **paso-2-ruta** (Por afinar; ruta): ia > api

- **paso-3-texto** (máx. 50)
  - es (Por afinar): El reporte queda guardado.
  - en (Falta):
- **paso-3-ruta** (Por afinar; ruta): api > db

- **paso-4-texto** (máx. 50)
  - es (Por afinar): Seguridad y Salud lo ve en el panel.
  - en (Falta):
- **paso-4-ruta** (Por afinar; ruta): api > web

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

- **captura-1-funcion** (Definido; opciones: 1, 2, 3): 1
- **captura-1-pantalla** (Por afinar): Panel de reportes
- **captura-1-accion** (Falta):
- **captura-1-medidas** (Definido): 1600 × 1000
- **captura-1-archivo** (Falta):
- **captura-1-titulo** (máx. 28)
  - es (Por afinar): Panel de reportes
  - en (Falta):
- **captura-1-alternativo**
  - es (Falta):
  - en (Falta):

- **captura-2-funcion** (Definido; opciones: 1, 2, 3): 2
- **captura-2-pantalla** (Por afinar): Nuevo reporte
- **captura-2-accion** (Falta):
- **captura-2-medidas** (Definido): 1080 × 2280
- **captura-2-archivo** (Falta):
- **captura-2-titulo** (máx. 28)
  - es (Por afinar): Nuevo reporte
  - en (Falta):
- **captura-2-alternativo**
  - es (Falta):
  - en (Falta):

- **captura-3-funcion** (Definido; opciones: 1, 2, 3): 3
- **captura-3-pantalla** (Por afinar): Conversación con el bot
- **captura-3-accion** (Falta):
- **captura-3-medidas** (Definido): 1080 × 2280
- **captura-3-archivo** (Falta):
- **captura-3-titulo** (máx. 28)
  - es (Por afinar): Conversación con el bot
  - en (Falta):
- **captura-3-alternativo**
  - es (Falta):
  - en (Falta):

## 7. Animaciones propias

- **animacion-cine** (Definido): conos y una valla a los lados, y todo el público con casco
- **animacion-orilla** (Definido): una obra con su estructura, una grúa que gira y un casco enorme; los pingüinos trabajan y cargan cajas
- **animacion-suelo** (Definido): conos unidos por cinta de seguridad
- **animacion-lamina** (Definido; solo principal): costa de día con témpanos, pingüinos, una foca, una ballena y aves

## 8. Pendientes

- **Falta, Mapa del sistema:** `capa-despliegue`, `isla-4-tecnologia`, `isla-5-tecnologia`, `isla-6-tecnologia`
- **Falta, Medios:** `video-1-pantalla`, `video-1-accion`, `video-1-archivo`, `video-1-titulo`, `video-1-alternativo`, `video-2-pantalla`, `video-2-accion`, `video-2-archivo`, `video-2-titulo`, `video-2-alternativo`, `captura-1-accion`, `captura-1-archivo`, `captura-1-alternativo`, `captura-2-accion`, `captura-2-archivo`, `captura-2-alternativo`, `captura-3-accion`, `captura-3-archivo`, `captura-3-alternativo`
- **Por afinar, Resumen:** `situacion`, `rol`, `tecnologias`
- **Por afinar, Textos de la ficha:** `frase`, `problema`, `resultado`, `decision-1-titulo`, `decision-1-texto`, `decision-2-titulo`, `decision-2-texto`, `decision-3-titulo`, `decision-3-texto`, `funcion-1-titulo`, `funcion-1-texto`, `funcion-2-titulo`, `funcion-2-texto`, `funcion-3-titulo`, `funcion-3-texto`
- **Por afinar, Números:** `numero-1-cifra`, `numero-1-texto`, `numero-1-fuente`, `numero-2-cifra`, `numero-2-texto`, `numero-2-fuente`, `numero-3-cifra`, `numero-3-texto`, `numero-3-fuente`
- **Por afinar, Mapa del sistema:** `capa-interfaz`, `capa-logica`, `capa-datos`, `capa-ia`, `capa-externos`, `isla-1-id`, `isla-1-pieza`, `isla-1-nombre`, `isla-1-tecnologia`, `isla-1-funcion`, `isla-2-id`, `isla-2-pieza`, `isla-2-nombre`, `isla-2-tecnologia`, `isla-2-funcion`, `isla-3-id`, `isla-3-pieza`, `isla-3-nombre`, `isla-3-tecnologia`, `isla-3-funcion`, `isla-4-id`, `isla-4-pieza`, `isla-4-nombre`, `isla-4-funcion`, `isla-5-id`, `isla-5-pieza`, `isla-5-nombre`, `isla-5-funcion`, `isla-6-id`, `isla-6-pieza`, `isla-6-nombre`, `isla-6-funcion`, `paso-1-texto`, `paso-1-ruta`, `paso-2-texto`, `paso-2-ruta`, `paso-3-texto`, `paso-3-ruta`, `paso-4-texto`, `paso-4-ruta`
- **Por afinar, Medios:** `captura-1-pantalla`, `captura-1-titulo`, `captura-2-pantalla`, `captura-2-titulo`, `captura-3-pantalla`, `captura-3-titulo`
- **Falta traducir:** 44 textos

## 9. Historial del documento

- 2026-12-25: videos y capturas sin tope, cada uno con su título
- 2026-12-25: se suman las capas de la arquitectura, con lo que ya decía el mapa
- 2026-12-24: se crea el documento con lo decidido y con los textos del prototipo como referencia
