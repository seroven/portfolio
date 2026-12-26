# Pautas: Nombre del proyecto

<!--
Cómo se usa
1. Copiar este archivo a docs/pautas/<id>.md al empezar el proyecto, no antes.
2. En la sección 3, dejar solo los campos que en docs/proyectos/<id>.md estén en "Falta" o "Por afinar".
3. Completar lo que está entre corchetes y entregar el archivo al agente que tiene acceso al código.

Los campos se llaman igual que en docs/plantillas/proyecto.md, para pasar la respuesta sin reinterpretarla.
`npm run projects` avisa si un nombre o un máximo deja de coincidir.
-->

## 1. Para qué es esto

Sebastián Rodríguez está haciendo su portafolio web. Cada proyecto tiene una ficha corta que cuenta el problema, las decisiones, cómo se usa y cómo funciona por dentro. La leen reclutadores y otros desarrolladores.

Tú tienes acceso al código de [proyecto]. Necesitamos datos comprobados en ese código y una demostración para grabar. No hace falta que diseñes nada ni que cambies el proyecto.

## 2. Lo que ya está definido

No propongas cambios sobre esto:

- [Copiar los campos en "Definido" del documento de proyecto.]

## 3. Lo que debes averiguar

Responde con este mismo formato. Los máximos cuentan caracteres, con espacios. Después de cada respuesta agrega una línea `fuente:` con el archivo que la respalda.

Escribe solo en español; la traducción se hace después. Usa frases simples, sin adornos ni palabras de venta.

Las islas y los pasos muestran el sistema funcionando: qué pasa desde que alguien lo usa hasta que obtiene su resultado. Cómo se programa no va ahí; si es una decisión importante, va en las decisiones.

Las piezas del mapa son un catálogo cerrado. Se eligen por lo que son, no por su tecnología:

- Interfaz: `web` página o panel, `mobile` app de celular, `form` formulario que es el centro del producto, `mic` entrada por voz, `lighthouse` entrada común a varias aplicaciones.
- Lógica: `api` servidor, `clock` tareas programadas o en segundo plano, `rules` reglas escritas que otra pieza sigue.
- Datos: `db` base de datos, `photos` almacén de archivos, `doc` documento que el sistema produce.
- IA: `ai` modelo o agente.
- Externos: `chat` canal de mensajes, `email` correos y avisos, `antenna` otro sistema conectado, `music` catálogo de música, `lyrics` servicio de letras.
- Despliegue: `crane` cómo se publica y dónde corre; `gate` un control que aprueba o bloquea un cambio.

- **frase** (máx. 90): qué es, en una frase.
- **problema** (máx. 220): por qué hizo falta y a quién le dolía.
- **resultado** (máx. 180): en qué quedó o quién lo usa.
- **decision-n-titulo** (máx. 35): qué se eligió. De 2 a 3 decisiones que se noten en el código.
- **decision-n-texto** (máx. 110): por qué se eligió.
- **funcion-n-titulo** (máx. 30): las funciones que mejor explican el producto. De 3 a 5 si el proyecto es principal; 3 si es secundario.
- **funcion-n-texto** (máx. 90): qué logra la persona con cada una.
- **numero-n-cifra**: solo si se puede comprobar.
- **numero-n-texto** (máx. 50): qué mide la cifra.
- **numero-n-fuente**: de dónde sale.
- **capa-interfaz**: lo que alguien ve y usa, con su tecnología. En las seis capas, si no existe: "No tiene: motivo".
- **capa-logica**: lo que aplica las reglas, como la API o las tareas programadas.
- **capa-datos**: dónde se guarda la información: bases, archivos, caché.
- **capa-ia**: modelos y agentes, y para qué se usan.
- **capa-externos**: servicios de terceros de los que depende.
- **capa-despliegue**: cómo se publica y dónde corre cada parte. Solo el servicio, sin direcciones ni nombres internos.
- **isla-n-id**: nombre corto de cada pieza del sistema. De 3 a 7: las que hacen falta para entenderlo, no todas.
- **isla-n-pieza**: qué es: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate. Si ninguna la representa, no la fuerces: escribe "ninguna:" y explica qué es.
- **isla-n-nombre** (máx. 20): cómo se llama la pieza.
- **isla-n-tecnologia** (máx. 28): con qué está hecha.
- **isla-n-funcion** (máx. 70): qué hace.
- **paso-n-texto** (máx. 50): el recorrido de la información cuando alguien usa el sistema, en 3 o 4 pasos.
- **paso-n-ruta**: las piezas que recorre, así: `app > api, api > db`.

## 4. Cómo preparar la demostración

- Levanta el proyecto en local, con una base de datos nueva. Nunca uses la de producción.
- Inventa todos los datos: personas, empresas, montos, correos y fotos. Que parezcan creíbles, no de relleno.
- Carga lo suficiente para que ninguna pantalla se vea vacía.
- Deja escritos los pasos y el usuario de prueba para repetirla.

## 5. Lo que hay que grabar

Los videos duran de 6 a 15 segundos, van sin sonido y terminan como empiezan, para repetirse en bucle. Oculta marcadores, extensiones y notificaciones.

- **video-n-pantalla**: [pantalla]
- **video-n-accion**: [qué ocurre, de principio a fin]
- **video-n-medidas**: [medidas]
- **video-n-archivo**: [nombre del archivo]
- **captura-n-funcion**: [número de la función a la que acompaña]
- **captura-n-pantalla**: [pantalla]
- **captura-n-accion**: [qué debe verse]
- **captura-n-medidas**: [medidas]
- **captura-n-archivo**: [nombre del archivo]

## 6. Lo que solo Sebastián puede responder

No lo supongas. Si encuentras una pista en el código, anótala como pregunta:

- [Por ejemplo: qué hizo él y qué hizo el equipo, o cuántas personas lo usan hoy.]

## 7. Reglas

- Cita el archivo que respalda cada dato.
- Si no lo encuentras, escribe "no encontrado". No supongas ni completes con lo habitual.
- Si el código contradice algo de la sección 2, avisa en lugar de corregirlo.
- No copies claves, tokens, direcciones internas ni datos reales de personas o empresas.
- No cambies el código del proyecto ni publiques nada.
