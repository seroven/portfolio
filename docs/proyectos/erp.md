# ERP

## 1. Resumen

- **id** (Definido): erp
- **nombre** (Definido): ERP
- **tipo** (Definido; opciones: principal, secundario): principal
- **orden** (Definido; número): 2
- **ambiente** (Definido; opciones: día, hielo blanco, ventisca, atardecer, noche): hielo blanco
- **plataforma** (Definido; opciones: web, móvil, web y móvil): web
- **situacion** (Por afinar; opciones: en producción, en beta, en desarrollo, retirado): en producción
- **procedencia**
  - es (Definido): Grupo Flesan
  - en (Definido): Grupo Flesan
- **rol**
  - es (Por afinar): Arquitectura y CI/CD
  - en (Falta):
- **tecnologias** (Por afinar; de 1 a 4, separadas por comas): TypeScript, GitHub Actions, Cursor

### Enlaces (de 0 a 3)

## 2. Permisos y límites

- **permiso** (Definido; opciones: no hace falta, concedido, pendiente): concedido
- **se-puede-mostrar** (Definido): videos e imágenes con datos ficticios, y las cifras que ya están en el CV
- **no-debe-aparecer** (Definido): enlaces de ningún tipo; nombres de personas y de obras, montos y direcciones internas; detalles de seguridad o de infraestructura
- **datos-ficticios** (Definido; opciones: sí, no): sí

## 3. Textos de la ficha

**Total de la ficha:** máx. 250 palabras por idioma, o 350 si es principal, sumando las secciones 3, 4 y 5.

- **frase** (máx. 90)
  - es (Por afinar): Varias aplicaciones en una misma base, preparada para desarrollar con agentes de código.
  - en (Falta):
- **problema** (máx. 220)
  - es (Por afinar): Cada proyecto complejo tardaba meses, y publicar una aplicación podía afectar a las demás.
  - en (Falta):
- **resultado** (máx. 180)
  - es (Por afinar): El equipo entrega en semanas, también al migrar sistemas escritos en otros lenguajes.
  - en (Falta):

### Lo que decidí (de 2 a 3)

- **decision-1-titulo** (máx. 35)
  - es (Por afinar): Darle reglas a la IA
  - en (Falta):
- **decision-1-texto** (máx. 110)
  - es (Por afinar): Un harness de reglas, documentación y contexto para que los agentes respeten la arquitectura.
  - en (Falta):

- **decision-2-titulo** (máx. 35)
  - es (Por afinar): Publicar por separado
  - en (Falta):
- **decision-2-texto** (máx. 110)
  - es (Por afinar): Cada aplicación se despliega de forma independiente con GitHub Actions.
  - en (Falta):

- **decision-3-titulo** (máx. 35)
  - es (Por afinar): Una misma base
  - en (Falta):
- **decision-3-texto** (máx. 110)
  - es (Por afinar): Plantillas y estándares comunes para que todo el equipo parta del mismo lugar.
  - en (Falta):

### Cómo se usa (de 3 a 5; secundario, 3)

- **funcion-1-titulo** (máx. 30)
  - es (Por afinar): Una entrada para todo
  - en (Falta):
- **funcion-1-texto** (máx. 90)
  - es (Por afinar): Las aplicaciones del ERP se abren desde un mismo inicio.
  - en (Falta):

- **funcion-2-titulo** (máx. 30)
  - es (Por afinar): Solicitud de fondos
  - en (Falta):
- **funcion-2-texto** (máx. 90)
  - es (Por afinar): Aprobaciones que tomaban de 4 a 5 días, ahora en menos de uno.
  - en (Falta):

- **funcion-3-titulo** (máx. 30)
  - es (Por afinar): Préstamos entre empresas
  - en (Falta):
- **funcion-3-texto** (máx. 90)
  - es (Por afinar): El ciclo completo del préstamo, con tipo de cambio automático en UF.
  - en (Falta):

## 4. Números

### Cifras (de 2 a 3, opcional)

- **numero-1-cifra**
  - es (Por afinar): 3–4 semanas
  - en (Falta):
- **numero-1-texto** (máx. 50)
  - es (Por afinar): en proyectos complejos que tomaban de 3 a 4 meses
  - en (Falta):
- **numero-1-fuente** (Por afinar): CV

- **numero-2-cifra**
  - es (Por afinar): 1–3 semanas
  - en (Falta):
- **numero-2-texto** (máx. 50)
  - es (Por afinar): para migrar un sistema legado
  - en (Falta):
- **numero-2-fuente** (Por afinar): CV

## 5. Mapa del sistema

### Capas

- **capa-interfaz** (Por afinar): Inicio común y aplicaciones web en TypeScript
- **capa-logica** (Por afinar): Reglas y contexto que sigue el agente
- **capa-datos** (Falta):
- **capa-ia** (Por afinar): Agente de código en Cursor
- **capa-externos** (Falta):
- **capa-despliegue** (Por afinar): GitHub Actions publica solo la aplicación que cambió

### Islas (de 3 a 7)

- **isla-1-id** (Por afinar): reg
- **isla-1-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): rules
- **isla-1-nombre** (máx. 20)
  - es (Por afinar): Reglas y contexto
  - en (Falta):
- **isla-1-tecnologia** (máx. 28)
  - es (Por afinar): Harness propio
  - en (Falta):
- **isla-1-funcion** (máx. 70)
  - es (Por afinar): Lo que el agente debe respetar: arquitectura, estilo y límites.
  - en (Falta):

- **isla-2-id** (Por afinar): ag
- **isla-2-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): ai
- **isla-2-nombre** (máx. 20)
  - es (Por afinar): Agente de código
  - en (Falta):
- **isla-2-tecnologia** (máx. 28)
  - es (Por afinar): Cursor
  - en (Falta):
- **isla-2-funcion** (máx. 70)
  - es (Por afinar): Escribe el cambio siguiendo las reglas del ERP.
  - en (Falta):

- **isla-3-id** (Por afinar): ci
- **isla-3-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): crane
- **isla-3-nombre** (máx. 20)
  - es (Por afinar): CI/CD
  - en (Falta):
- **isla-3-tecnologia** (máx. 28)
  - es (Por afinar): GitHub Actions
  - en (Falta):
- **isla-3-funcion** (máx. 70)
  - es (Por afinar): Revisa, compila y publica solo la aplicación que cambió.
  - en (Falta):

- **isla-4-id** (Por afinar): ini
- **isla-4-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): lighthouse
- **isla-4-nombre** (máx. 20)
  - es (Por afinar): Inicio del ERP
  - en (Falta):
- **isla-4-tecnologia** (máx. 28)
  - es (Por afinar): TypeScript
  - en (Falta):
- **isla-4-funcion** (máx. 70)
  - es (Por afinar): La entrada común a todas las aplicaciones.
  - en (Falta):

- **isla-5-id** (Por afinar): fon
- **isla-5-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): web
- **isla-5-nombre** (máx. 20)
  - es (Por afinar): Solicitud de fondos
  - en (Falta):
- **isla-5-tecnologia** (máx. 28)
  - es (Por afinar): TypeScript
  - en (Falta):
- **isla-5-funcion** (máx. 70)
  - es (Por afinar): Aprobaciones en menos de un día.
  - en (Falta):

- **isla-6-id** (Por afinar): pre
- **isla-6-pieza** (Por afinar; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane): web
- **isla-6-nombre** (máx. 20)
  - es (Por afinar): Préstamos
  - en (Falta):
- **isla-6-tecnologia** (máx. 28)
  - es (Por afinar): TypeScript
  - en (Falta):
- **isla-6-funcion** (máx. 70)
  - es (Por afinar): Ciclo completo del préstamo, con tipo de cambio en UF.
  - en (Falta):

### Pasos (de 3 a 4)

- **paso-1-texto** (máx. 50)
  - es (Por afinar): El agente parte de las reglas del ERP.
  - en (Falta):
- **paso-1-ruta** (Por afinar; ruta): reg > ag

- **paso-2-texto** (máx. 50)
  - es (Por afinar): El cambio se revisa y pasa a GitHub Actions.
  - en (Falta):
- **paso-2-ruta** (Por afinar; ruta): ag > ci

- **paso-3-texto** (máx. 50)
  - es (Por afinar): Se publica solo la aplicación que cambió.
  - en (Falta):
- **paso-3-ruta** (Por afinar; ruta): ci > fon

- **paso-4-texto** (máx. 50)
  - es (Por afinar): Las demás siguen funcionando igual.
  - en (Falta):
- **paso-4-ruta** (Por afinar; ruta): ini, pre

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
- **captura-1-pantalla** (Por afinar): Inicio del ERP
- **captura-1-accion** (Falta):
- **captura-1-medidas** (Definido): 1600 × 1000
- **captura-1-archivo** (Falta):
- **captura-1-titulo** (máx. 28)
  - es (Por afinar): Inicio del ERP
  - en (Falta):
- **captura-1-alternativo**
  - es (Falta):
  - en (Falta):

- **captura-2-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-2-pantalla** (Por afinar): Solicitud de fondos
- **captura-2-accion** (Falta):
- **captura-2-medidas** (Definido): 1600 × 1000
- **captura-2-archivo** (Falta):
- **captura-2-titulo** (máx. 28)
  - es (Por afinar): Solicitud de fondos
  - en (Falta):
- **captura-2-alternativo**
  - es (Falta):
  - en (Falta):

- **captura-3-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-3-pantalla** (Por afinar): Préstamos
- **captura-3-accion** (Falta):
- **captura-3-medidas** (Definido): 1600 × 1000
- **captura-3-archivo** (Falta):
- **captura-3-titulo** (máx. 28)
  - es (Por afinar): Préstamos
  - en (Falta):
- **captura-3-alternativo**
  - es (Falta):
  - en (Falta):

## 7. Animaciones propias

- **animacion-cine** (Definido): módulos que se apilan y se acomodan solos
- **animacion-orilla** (Definido): módulos que encajan en una misma base, con uno que siempre está saliendo; los pingüinos los revisan y cargan piezas
- **animacion-suelo** (Definido): una línea de datos que une bloques, con piezas que viajan de uno a otro
- **animacion-lamina** (Definido; solo principal): placa de hielo cruzada por un canal angosto, con pingüinos, una foca y aves

## 8. Pendientes

- **Falta, Mapa del sistema:** `capa-datos`, `capa-externos`
- **Falta, Medios:** `video-1-pantalla`, `video-1-accion`, `video-1-archivo`, `video-1-titulo`, `video-1-alternativo`, `captura-1-accion`, `captura-1-archivo`, `captura-1-alternativo`, `captura-2-accion`, `captura-2-archivo`, `captura-2-alternativo`, `captura-3-accion`, `captura-3-archivo`, `captura-3-alternativo`
- **Por afinar, Resumen:** `situacion`, `rol`, `tecnologias`
- **Por afinar, Textos de la ficha:** `frase`, `problema`, `resultado`, `decision-1-titulo`, `decision-1-texto`, `decision-2-titulo`, `decision-2-texto`, `decision-3-titulo`, `decision-3-texto`, `funcion-1-titulo`, `funcion-1-texto`, `funcion-2-titulo`, `funcion-2-texto`, `funcion-3-titulo`, `funcion-3-texto`
- **Por afinar, Números:** `numero-1-cifra`, `numero-1-texto`, `numero-1-fuente`, `numero-2-cifra`, `numero-2-texto`, `numero-2-fuente`
- **Por afinar, Mapa del sistema:** `capa-interfaz`, `capa-logica`, `capa-ia`, `capa-despliegue`, `isla-1-id`, `isla-1-pieza`, `isla-1-nombre`, `isla-1-tecnologia`, `isla-1-funcion`, `isla-2-id`, `isla-2-pieza`, `isla-2-nombre`, `isla-2-tecnologia`, `isla-2-funcion`, `isla-3-id`, `isla-3-pieza`, `isla-3-nombre`, `isla-3-tecnologia`, `isla-3-funcion`, `isla-4-id`, `isla-4-pieza`, `isla-4-nombre`, `isla-4-tecnologia`, `isla-4-funcion`, `isla-5-id`, `isla-5-pieza`, `isla-5-nombre`, `isla-5-tecnologia`, `isla-5-funcion`, `isla-6-id`, `isla-6-pieza`, `isla-6-nombre`, `isla-6-tecnologia`, `isla-6-funcion`, `paso-1-texto`, `paso-1-ruta`, `paso-2-texto`, `paso-2-ruta`, `paso-3-texto`, `paso-3-ruta`, `paso-4-texto`, `paso-4-ruta`
- **Por afinar, Medios:** `captura-1-pantalla`, `captura-1-titulo`, `captura-2-pantalla`, `captura-2-titulo`, `captura-3-pantalla`, `captura-3-titulo`
- **Falta traducir:** 45 textos

## 9. Historial del documento

- 2026-12-25: videos y capturas sin tope, cada uno con su título
- 2026-12-25: se decide, por ahora, que el mapa muestre el sistema en uso y una isla de despliegue; el trabajo con agentes pasa a las decisiones. Se rehace con los datos del código
- 2026-12-25: se suman las capas de la arquitectura, con lo que ya decía el mapa
- 2026-12-24: el prototipo une además `ci` con `ini` y `pre` sin que nadie camine por ahí; el template todavía no tiene dónde guardarlo
- 2026-12-24: se crea el documento con lo decidido y con los textos del prototipo como referencia
