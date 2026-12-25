# EVA

## 1. Resumen

- **id** (Definido): eva
- **nombre** (Definido): EVA
- **tipo** (Definido; opciones: principal, secundario): principal
- **orden** (Definido; número): 3
- **ambiente** (Definido; opciones: día, hielo blanco, ventisca, atardecer, noche): ventisca
- **plataforma** (Definido; opciones: web, móvil, web y móvil): web
- **situacion** (Falta; opciones: en producción, en beta, en desarrollo, retirado):
- **procedencia**
  - es (Definido): Grupo Flesan
  - en (Definido): Grupo Flesan
- **rol**
  - es (Falta):
  - en (Falta):
- **tecnologias** (Por afinar; de 1 a 4, separadas por comas): React, TypeScript, FastAPI, PostgreSQL

### Enlaces (de 0 a 3)

## 2. Permisos y límites

- **permiso** (Definido; opciones: no hace falta, concedido, pendiente): concedido
- **se-puede-mostrar** (Definido): videos e imágenes con datos ficticios
- **no-debe-aparecer** (Definido): enlaces de ningún tipo; nombres de personas y de obras, montos y direcciones internas; detalles de seguridad o de infraestructura
- **datos-ficticios** (Definido; opciones: sí, no): sí

## 3. Textos de la ficha

**Total de la ficha:** máx. 250 palabras por idioma, sumando las secciones 3, 4 y 5.

- **frase** (máx. 90)
  - es (Por afinar): Mesa de ayuda que mide cuánto tarda cada área en resolver.
  - en (Falta):
- **problema** (máx. 220)
  - es (Falta):
  - en (Falta):
- **resultado** (máx. 180)
  - es (Falta):
  - en (Falta):

### Lo que decidí (de 2 a 3)

- **decision-1-titulo** (máx. 35)
  - es (Por afinar): Medir solo las horas hábiles
  - en (Falta):
- **decision-1-texto** (máx. 110)
  - es (Por afinar): El plazo corre de lunes a viernes, de 9 a 6. Las noches y los fines de semana no cuentan.
  - en (Falta):

- **decision-2-titulo** (máx. 35)
  - es (Por afinar): Separar el tiempo por área
  - en (Falta):
- **decision-2-texto** (máx. 110)
  - es (Por afinar): Si un ticket cambia de área, cada una responde por lo suyo.
  - en (Falta):

- **decision-3-titulo** (máx. 35)
  - es (Por afinar): Abrirla a otros sistemas
  - en (Falta):
- **decision-3-texto** (máx. 110)
  - es (Por afinar): Una API permite crear y seguir tickets desde otras aplicaciones.
  - en (Falta):

### Cómo se usa (de 3 a 3)

- **funcion-1-titulo** (máx. 30)
  - es (Por afinar): Tablero por estado
  - en (Falta):
- **funcion-1-texto** (máx. 90)
  - es (Por afinar): Los tickets avanzan de abierto a cerrado y se ve quién los tiene.
  - en (Falta):

- **funcion-2-titulo** (máx. 30)
  - es (Por afinar): Formulario configurable
  - en (Falta):
- **funcion-2-texto** (máx. 90)
  - es (Por afinar): Cada área define los campos que necesita.
  - en (Falta):

- **funcion-3-titulo** (máx. 30)
  - es (Por afinar): Cumplimiento de plazos
  - en (Falta):
- **funcion-3-texto** (máx. 90)
  - es (Por afinar): Un panel muestra qué se resolvió a tiempo.
  - en (Falta):

## 4. Números

### Cifras (de 2 a 3, opcional)

## 5. Mapa del sistema

### Capas

- **capa-interfaz** (Por afinar): Portal en React y TypeScript
- **capa-logica** (Por afinar): API en FastAPI y reloj de plazos en Python
- **capa-datos** (Por afinar): PostgreSQL
- **capa-ia** (Falta):
- **capa-externos** (Por afinar): Correo y otros sistemas que usan la API de integración
- **capa-despliegue** (Falta):

### Islas (de 3 a 7)

- **isla-1-id** (Por afinar): web
- **isla-1-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): web
- **isla-1-nombre** (máx. 20)
  - es (Por afinar): Portal
  - en (Falta):
- **isla-1-tecnologia** (máx. 28)
  - es (Por afinar): React · TypeScript
  - en (Falta):
- **isla-1-funcion** (máx. 70)
  - es (Por afinar): Crear tickets, atenderlos y ver los reportes.
  - en (Falta):

- **isla-2-id** (Por afinar): ext
- **isla-2-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): antenna
- **isla-2-nombre** (máx. 20)
  - es (Por afinar): Otros sistemas
  - en (Falta):
- **isla-2-tecnologia** (máx. 28)
  - es (Por afinar): API de integración
  - en (Falta):
- **isla-2-funcion** (máx. 70)
  - es (Por afinar): Crean y siguen tickets sin entrar al portal.
  - en (Falta):

- **isla-3-id** (Por afinar): api
- **isla-3-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): api
- **isla-3-nombre** (máx. 20)
  - es (Por afinar): API de EVA
  - en (Falta):
- **isla-3-tecnologia** (máx. 28)
  - es (Por afinar): FastAPI
  - en (Falta):
- **isla-3-funcion** (máx. 70)
  - es (Por afinar): Aplica las reglas y mueve cada ticket.
  - en (Falta):

- **isla-4-id** (Por afinar): rel
- **isla-4-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): clock
- **isla-4-nombre** (máx. 20)
  - es (Por afinar): Reloj de plazos
  - en (Falta):
- **isla-4-tecnologia** (máx. 28)
  - es (Por afinar): Python
  - en (Falta):
- **isla-4-funcion** (máx. 70)
  - es (Por afinar): Suma solo las horas hábiles de cada área.
  - en (Falta):

- **isla-5-id** (Por afinar): cor
- **isla-5-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): email
- **isla-5-nombre** (máx. 20)
  - es (Por afinar): Avisos
  - en (Falta):
- **isla-5-tecnologia** (máx. 28)
  - es (Por afinar): Correo
  - en (Falta):
- **isla-5-funcion** (máx. 70)
  - es (Por afinar): Avisa cuando un ticket cambia.
  - en (Falta):

- **isla-6-id** (Por afinar): db
- **isla-6-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): db
- **isla-6-nombre** (máx. 20)
  - es (Por afinar): Base de datos
  - en (Falta):
- **isla-6-tecnologia** (máx. 28)
  - es (Por afinar): PostgreSQL
  - en (Falta):
- **isla-6-funcion** (máx. 70)
  - es (Por afinar): Guarda tickets, mensajes e historial.
  - en (Falta):

### Pasos (de 3 a 4)

- **paso-1-texto** (máx. 50)
  - es (Por afinar): La solicitud llega del portal o de otro sistema.
  - en (Falta):
- **paso-1-ruta** (Por afinar; ruta): web > api, ext > api

- **paso-2-texto** (máx. 50)
  - es (Por afinar): La API la guarda y envía el aviso.
  - en (Falta):
- **paso-2-ruta** (Por afinar; ruta): api > db, api > cor

- **paso-3-texto** (máx. 50)
  - es (Por afinar): El reloj cuenta solo las horas hábiles.
  - en (Falta):
- **paso-3-ruta** (Por afinar; ruta): api > rel

- **paso-4-texto** (máx. 50)
  - es (Por afinar): El portal muestra quién cumple su plazo.
  - en (Falta):
- **paso-4-ruta** (Por afinar; ruta): rel > api > web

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

- **captura-1-funcion** (Definido; opciones: 1, 2, 3): 1
- **captura-1-pantalla** (Por afinar): Tablero
- **captura-1-accion** (Falta):
- **captura-1-medidas** (Definido): 1600 × 1000
- **captura-1-archivo** (Falta):
- **captura-1-titulo** (máx. 28)
  - es (Por afinar): Tablero
  - en (Falta):
- **captura-1-alternativo**
  - es (Falta):
  - en (Falta):

- **captura-2-funcion** (Definido; opciones: 1, 2, 3): 2
- **captura-2-pantalla** (Por afinar): Nuevo ticket
- **captura-2-accion** (Falta):
- **captura-2-medidas** (Definido): 1600 × 1000
- **captura-2-archivo** (Falta):
- **captura-2-titulo** (máx. 28)
  - es (Por afinar): Nuevo ticket
  - en (Falta):
- **captura-2-alternativo**
  - es (Falta):
  - en (Falta):

- **captura-3-funcion** (Definido; opciones: 1, 2, 3): 3
- **captura-3-pantalla** (Por afinar): Panel de plazos
- **captura-3-accion** (Falta):
- **captura-3-medidas** (Definido): 1600 × 1000
- **captura-3-archivo** (Falta):
- **captura-3-titulo** (máx. 28)
  - es (Por afinar): Panel de plazos
  - en (Falta):
- **captura-3-alternativo**
  - es (Falta):
  - en (Falta):

## 7. Animaciones propias

- **animacion-cine** (Definido): un faro a un lado, un poste con campana al otro y el público con tickets en alto
- **animacion-orilla** (Definido): una cabaña de ayuda con ventanilla y un faro; los pingüinos esperan con su ticket
- **animacion-suelo** (Definido): postes con luz y tickets que se lleva el viento
- **animacion-lamina** (Definido; solo principal): un faro barre la tormenta con su luz y los pingüinos hacen fila con sus tickets hacia la cabaña de ayuda

## 8. Pendientes

- **Falta, Resumen:** `situacion`, `rol`
- **Falta, Textos de la ficha:** `problema`, `resultado`
- **Falta, Mapa del sistema:** `capa-ia`, `capa-despliegue`
- **Falta, Medios:** `video-1-pantalla`, `video-1-accion`, `video-1-archivo`, `video-1-titulo`, `video-1-alternativo`, `captura-1-accion`, `captura-1-archivo`, `captura-1-alternativo`, `captura-2-accion`, `captura-2-archivo`, `captura-2-alternativo`, `captura-3-accion`, `captura-3-archivo`, `captura-3-alternativo`
- **Por afinar, Resumen:** `tecnologias`
- **Por afinar, Textos de la ficha:** `frase`, `decision-1-titulo`, `decision-1-texto`, `decision-2-titulo`, `decision-2-texto`, `decision-3-titulo`, `decision-3-texto`, `funcion-1-titulo`, `funcion-1-texto`, `funcion-2-titulo`, `funcion-2-texto`, `funcion-3-titulo`, `funcion-3-texto`
- **Por afinar, Mapa del sistema:** `capa-interfaz`, `capa-logica`, `capa-datos`, `capa-externos`, `isla-1-id`, `isla-1-pieza`, `isla-1-nombre`, `isla-1-tecnologia`, `isla-1-funcion`, `isla-2-id`, `isla-2-pieza`, `isla-2-nombre`, `isla-2-tecnologia`, `isla-2-funcion`, `isla-3-id`, `isla-3-pieza`, `isla-3-nombre`, `isla-3-tecnologia`, `isla-3-funcion`, `isla-4-id`, `isla-4-pieza`, `isla-4-nombre`, `isla-4-tecnologia`, `isla-4-funcion`, `isla-5-id`, `isla-5-pieza`, `isla-5-nombre`, `isla-5-tecnologia`, `isla-5-funcion`, `isla-6-id`, `isla-6-pieza`, `isla-6-nombre`, `isla-6-tecnologia`, `isla-6-funcion`, `paso-1-texto`, `paso-1-ruta`, `paso-2-texto`, `paso-2-ruta`, `paso-3-texto`, `paso-3-ruta`, `paso-4-texto`, `paso-4-ruta`
- **Por afinar, Medios:** `captura-1-pantalla`, `captura-1-titulo`, `captura-2-pantalla`, `captura-2-titulo`, `captura-3-pantalla`, `captura-3-titulo`
- **Falta traducir:** 38 textos

## 9. Historial del documento

- 2026-12-25: videos y capturas sin tope, cada uno con su título
- 2026-12-25: se suman las capas de la arquitectura, con lo que ya decía el mapa
- 2026-12-24: se crea el documento con lo decidido y con los textos del prototipo como referencia
