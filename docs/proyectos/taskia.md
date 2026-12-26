# Taskia

## 1. Resumen

- **id** (Definido): taskia
- **nombre** (Definido): Taskia
- **tipo** (Definido; opciones: principal, secundario): principal
- **orden** (Definido; número): 5
- **ambiente** (Definido; opciones: día, hielo blanco, ventisca, atardecer, noche): noche
- **plataforma** (Definido; opciones: web, móvil, web y móvil): web
- **situacion** (Por afinar; opciones: en producción, en beta, en desarrollo, retirado): en beta
- **procedencia**
  - es (Por afinar): Personal
  - en (Falta):
- **rol**
  - es (Por afinar): Idea, diseño y desarrollo
  - en (Falta):
- **tecnologias** (Por afinar; de 1 a 4, separadas por comas): React, Express, Gemini, Supabase

### Enlaces (de 0 a 3)

- **enlace-1-tipo** (Falta; opciones: web, android, ios, repositorio):
- **enlace-1-url** (Falta):

## 2. Permisos y límites

- **permiso** (Definido; opciones: no hace falta, concedido, pendiente): no hace falta
- **se-puede-mostrar** (Falta):
- **no-debe-aparecer** (Definido): nombre, foto o datos de ningún menor de edad
- **datos-ficticios** (Definido; opciones: sí, no): no

## 3. Textos de la ficha

**Total de la ficha:** máx. 250 palabras por idioma, o 350 si es principal, sumando las secciones 3, 4 y 5.

- **frase** (máx. 90)
  - es (Por afinar): Tutor de estudio con IA para niños, por chat y por voz.
  - en (Falta):
- **problema** (máx. 220)
  - es (Por afinar): Un niño con una duda no siempre tiene un profesor a mano, y muchas familias no pueden pagar uno particular.
  - en (Falta):
- **resultado** (máx. 180)
  - es (Por afinar): Quise que la IA dibujara los ejercicios en una pizarra. Las imágenes salían inconsistentes, así que la quité: con niños, prefiero menos funciones y menos errores.
  - en (Falta):

### Lo que decidí (de 2 a 3)

- **decision-1-titulo** (máx. 35)
  - es (Por afinar): Pistas, no respuestas
  - en (Falta):
- **decision-1-texto** (máx. 110)
  - es (Por afinar): El tutor guía paso a paso y no entrega la solución.
  - en (Falta):

- **decision-2-titulo** (máx. 35)
  - es (Por afinar): Memoria corta y barata
  - en (Falta):
- **decision-2-texto** (máx. 110)
  - es (Por afinar): Un resumen del avance en cada mensaje gasta menos tokens sin perder el hilo.
  - en (Falta):

- **decision-3-titulo** (máx. 35)
  - es (Por afinar): Conocer el costo real
  - en (Falta):
- **decision-3-texto** (máx. 110)
  - es (Por afinar): Registro el consumo de la API por usuario.
  - en (Falta):

### Cómo se usa (de 3 a 5; secundario, 3)

- **funcion-1-titulo** (máx. 30)
  - es (Por afinar): Estudiar conversando
  - en (Falta):
- **funcion-1-texto** (máx. 90)
  - es (Por afinar): El niño escribe, habla o manda la foto de su cuaderno.
  - en (Falta):

- **funcion-2-titulo** (máx. 30)
  - es (Por afinar): Desafíos
  - en (Falta):
- **funcion-2-texto** (máx. 90)
  - es (Por afinar): Exámenes generados por IA para practicar un tema.
  - en (Falta):

- **funcion-3-titulo** (máx. 30)
  - es (Por afinar): Las tareas de hoy
  - en (Falta):
- **funcion-3-texto** (máx. 90)
  - es (Por afinar): El Campamento reúne lo que hay que entregar.
  - en (Falta):

## 4. Números

### Cifras (de 2 a 3, opcional)

- **numero-1-cifra**
  - es (Por afinar): US$ 0,0022
  - en (Falta):
- **numero-1-texto** (máx. 50)
  - es (Por afinar): por mensaje del tutor
  - en (Falta):
- **numero-1-fuente** (Falta):

- **numero-2-cifra**
  - es (Por afinar): Más de 10
  - en (Falta):
- **numero-2-texto** (máx. 50)
  - es (Por afinar): intentos antes de descartar la pizarra
  - en (Falta):
- **numero-2-fuente** (Falta):

## 5. Mapa del sistema

### Capas

- **capa-interfaz** (Por afinar): Web en React
- **capa-logica** (Por afinar): API en Express
- **capa-datos** (Por afinar): Supabase, y las fotos en Cloudinary
- **capa-ia** (Por afinar): API de Gemini
- **capa-externos** (Falta):
- **capa-despliegue** (Por afinar): La API corre en Render

### Islas (de 3 a 7)

- **isla-1-id** (Por afinar): web
- **isla-1-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): web
- **isla-1-nombre** (máx. 20)
  - es (Por afinar): Web de estudio
  - en (Falta):
- **isla-1-tecnologia** (máx. 28)
  - es (Por afinar): React
  - en (Falta):
- **isla-1-funcion** (máx. 70)
  - es (Por afinar): El chat, los desafíos y el Campamento.
  - en (Falta):

- **isla-2-id** (Por afinar): api
- **isla-2-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): api
- **isla-2-nombre** (máx. 20)
  - es (Por afinar): API
  - en (Falta):
- **isla-2-tecnologia** (máx. 28)
  - es (Por afinar): Express · Render
  - en (Falta):
- **isla-2-funcion** (máx. 70)
  - es (Por afinar): Arma cada pedido y cuida cuántos tokens se gastan.
  - en (Falta):

- **isla-3-id** (Por afinar): ia
- **isla-3-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): ai
- **isla-3-nombre** (máx. 20)
  - es (Por afinar): Tutor
  - en (Falta):
- **isla-3-tecnologia** (máx. 28)
  - es (Por afinar): API de Gemini
  - en (Falta):
- **isla-3-funcion** (máx. 70)
  - es (Por afinar): Guía con pistas y no entrega la solución.
  - en (Falta):

- **isla-4-id** (Por afinar): fot
- **isla-4-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): photos
- **isla-4-nombre** (máx. 20)
  - es (Por afinar): Fotos
  - en (Falta):
- **isla-4-tecnologia** (máx. 28)
  - es (Por afinar): Cloudinary
  - en (Falta):
- **isla-4-funcion** (máx. 70)
  - es (Por afinar): Las fotos del cuaderno que manda el niño.
  - en (Falta):

- **isla-5-id** (Por afinar): db
- **isla-5-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): db
- **isla-5-nombre** (máx. 20)
  - es (Por afinar): Base de datos
  - en (Falta):
- **isla-5-tecnologia** (máx. 28)
  - es (Por afinar): Supabase
  - en (Falta):
- **isla-5-funcion** (máx. 70)
  - es (Por afinar): Avance, resúmenes y consumo por usuario.
  - en (Falta):

### Pasos (de 3 a 4)

- **paso-1-texto** (máx. 50)
  - es (Por afinar): El niño escribe, habla o manda una foto.
  - en (Falta):
- **paso-1-ruta** (Por afinar; ruta): web > api, api > fot

- **paso-2-texto** (máx. 50)
  - es (Por afinar): El tutor recibe la duda y un resumen corto.
  - en (Falta):
- **paso-2-ruta** (Por afinar; ruta): api > ia

- **paso-3-texto** (máx. 50)
  - es (Por afinar): Responde con una pista, no con la solución.
  - en (Falta):
- **paso-3-ruta** (Por afinar; ruta): ia > api > web

- **paso-4-texto** (máx. 50)
  - es (Por afinar): El avance y el consumo quedan guardados.
  - en (Falta):
- **paso-4-ruta** (Por afinar; ruta): api > db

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

### Capturas (3 o más)

- **captura-1-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-1-pantalla** (Por afinar): Chat del tutor
- **captura-1-accion** (Falta):
- **captura-1-medidas** (Definido): 1600 × 1000
- **captura-1-archivo** (Falta):
- **captura-1-titulo** (máx. 28)
  - es (Por afinar): Chat del tutor
  - en (Falta):
- **captura-1-alternativo**
  - es (Falta):
  - en (Falta):

- **captura-2-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-2-pantalla** (Por afinar): Desafío
- **captura-2-accion** (Falta):
- **captura-2-medidas** (Definido): 1600 × 1000
- **captura-2-archivo** (Falta):
- **captura-2-titulo** (máx. 28)
  - es (Por afinar): Desafío
  - en (Falta):
- **captura-2-alternativo**
  - es (Falta):
  - en (Falta):

- **captura-3-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-3-pantalla** (Por afinar): Campamento
- **captura-3-accion** (Falta):
- **captura-3-medidas** (Definido): 1600 × 1000
- **captura-3-archivo** (Falta):
- **captura-3-titulo** (máx. 28)
  - es (Por afinar): Campamento
  - en (Falta):
- **captura-3-alternativo**
  - es (Falta):
  - en (Falta):

## 7. Animaciones propias

- **animacion-cine** (Definido): el robot tutor a un lado y una pila de libros al otro
- **animacion-orilla** (Definido): una clase al aire libre con pizarra y robot tutor; los pingüinos atienden desde sus carpetas
- **animacion-suelo** (Definido): libros y bloques que saltan
- **animacion-lamina** (Definido; solo principal): noche con aurora y una carpa encendida, con pingüinos que duermen al lado

## 8. Pendientes

- **Falta, Resumen:** `enlace-1-tipo`, `enlace-1-url`
- **Falta, Permisos y límites:** `se-puede-mostrar`
- **Falta, Números:** `numero-1-fuente`, `numero-2-fuente`
- **Falta, Mapa del sistema:** `capa-externos`
- **Falta, Medios:** `video-1-pantalla`, `video-1-accion`, `video-1-archivo`, `video-1-titulo`, `video-1-alternativo`, `captura-1-accion`, `captura-1-archivo`, `captura-1-alternativo`, `captura-2-accion`, `captura-2-archivo`, `captura-2-alternativo`, `captura-3-accion`, `captura-3-archivo`, `captura-3-alternativo`
- **Por afinar, Resumen:** `situacion`, `procedencia`, `rol`, `tecnologias`
- **Por afinar, Textos de la ficha:** `frase`, `problema`, `resultado`, `decision-1-titulo`, `decision-1-texto`, `decision-2-titulo`, `decision-2-texto`, `decision-3-titulo`, `decision-3-texto`, `funcion-1-titulo`, `funcion-1-texto`, `funcion-2-titulo`, `funcion-2-texto`, `funcion-3-titulo`, `funcion-3-texto`
- **Por afinar, Números:** `numero-1-cifra`, `numero-1-texto`, `numero-2-cifra`, `numero-2-texto`
- **Por afinar, Mapa del sistema:** `capa-interfaz`, `capa-logica`, `capa-datos`, `capa-ia`, `capa-despliegue`, `isla-1-id`, `isla-1-pieza`, `isla-1-nombre`, `isla-1-tecnologia`, `isla-1-funcion`, `isla-2-id`, `isla-2-pieza`, `isla-2-nombre`, `isla-2-tecnologia`, `isla-2-funcion`, `isla-3-id`, `isla-3-pieza`, `isla-3-nombre`, `isla-3-tecnologia`, `isla-3-funcion`, `isla-4-id`, `isla-4-pieza`, `isla-4-nombre`, `isla-4-tecnologia`, `isla-4-funcion`, `isla-5-id`, `isla-5-pieza`, `isla-5-nombre`, `isla-5-tecnologia`, `isla-5-funcion`, `paso-1-texto`, `paso-1-ruta`, `paso-2-texto`, `paso-2-ruta`, `paso-3-texto`, `paso-3-ruta`, `paso-4-texto`, `paso-4-ruta`
- **Por afinar, Medios:** `captura-1-pantalla`, `captura-1-titulo`, `captura-2-pantalla`, `captura-2-titulo`, `captura-3-pantalla`, `captura-3-titulo`
- **Falta traducir:** 43 textos

## 9. Historial del documento

- 2026-12-25: videos y capturas sin tope, cada uno con su título
- 2026-12-25: se suman las capas de la arquitectura, con lo que ya decía el mapa
- 2026-12-24: se crea el documento con lo decidido y con los textos del prototipo como referencia
