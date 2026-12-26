# Nombre del proyecto

<!--
Cómo se usa
1. Copiar este archivo a docs/proyectos/<id>.md y cambiar el título.
2. Escribir el valor después de los dos puntos y poner el estado de cada campo.
3. Ejecutar `npm run projects -- --update`, que revisa el documento y escribe la sección 8.

Estados
- Definido: aprobado por Sebastián. No se cambia sin preguntarle.
- Por afinar: hay un texto de referencia, pero debe rehacerse.
- Falta: no hay información. Se deja vacío; no se inventa.

Reglas
- Lo que va entre paréntesis (máximos, opciones) se copia igual: solo se cambia el estado.
- Los máximos cuentan caracteres, con espacios.
- En los grupos, la "n" se reemplaza por 1, 2, 3… y se repite el bloque completo.
- Un grupo opcional sin datos se deja solo con su título.
- Los comentarios como este se pueden borrar en la copia.
- El repositorio es público: nada de claves, nombres de clientes finales ni datos reales de empresas.
-->

## 1. Resumen

- **id** (Falta):
  <!-- Identificador en minúsculas. Es el nombre del archivo y va en la dirección. Ejemplo: faro -->
- **nombre** (Falta):
  <!-- Como se muestra en el sitio. Ejemplo: Faro -->
- **tipo** (Falta; opciones: principal, secundario):
  <!-- Principal sale en la landing y el cine (máximo 5). Secundario, solo en el cine. Ejemplo: secundario -->
- **orden** (Falta; número):
  <!-- Lugar en la landing y el cine. Ejemplo: 8 -->
- **ambiente** (Falta; opciones: día, hielo blanco, ventisca, atardecer, noche):
  <!-- Los principales no repiten ambiente. Ejemplo: noche -->
- **plataforma** (Falta; opciones: web, móvil, web y móvil):
  <!-- Ejemplo: web y móvil -->
- **situacion** (Falta; opciones: en producción, en beta, en desarrollo, retirado):
  <!-- En producción: alguien la usa de verdad, aunque sea una persona. En beta: funciona, pero sigue en pruebas. En desarrollo: todavía no se puede usar completa. Retirado: ya no se usa. Ejemplo: en beta -->
- **procedencia**
  - es (Falta):
  - en (Falta):
  <!-- De dónde salió. Ejemplo: Personal / Personal -->
- **rol** (Falta; opciones: desarrollador fullstack, arquitecto y desarrollador fullstack, fundador y desarrollador fullstack):
  <!-- Desarrollador fullstack: un producto propio que construyó entero. Arquitecto: además definió la arquitectura, para una empresa o un cliente. Fundador: un producto propio pensado para lanzarse al público. Ejemplo: desarrollador fullstack -->
- **tecnologias** (Falta; de 1 a 4, separadas por comas):
  <!-- Las principales, para la lámina de la landing. Solo nombres propios, que no se traducen. Ejemplo: Flutter, PostgreSQL -->

### Enlaces (de 0 a 3)

- **enlace-n-tipo** (Falta; opciones: web, android, ios, repositorio):
  <!-- Ejemplo: web -->
- **enlace-n-url** (Falta):
  <!-- Ejemplo: https://ejemplo.com -->

## 2. Permisos y límites

- **permiso** (Falta; opciones: no hace falta, concedido, pendiente):
  <!-- Solo la situación. Quién lo autorizó se anota en Notion, porque este repositorio es público. Ejemplo: concedido -->
- **se-puede-mostrar** (Falta):
  <!-- Ejemplo: videos e imágenes con datos ficticios, y las cifras del CV -->
- **no-debe-aparecer** (Falta):
  <!-- Ejemplo: enlaces, nombres de personas y documentos internos -->
- **datos-ficticios** (Falta; opciones: sí, no):
  <!-- Con "sí", la landing, el cine y la ficha muestran la nota "Demostración con datos ficticios". Ejemplo: sí -->

## 3. Textos de la ficha

**Total de la ficha:** máx. 250 palabras por idioma, o 350 si es principal, sumando las secciones 3, 4 y 5.

- **frase** (máx. 90)
  - es (Falta):
  - en (Falta):
  <!-- Qué es, en una frase. Ejemplo: Avisos de marea para pescadores. / Tide alerts for fishermen. -->
- **problema** (máx. 220)
  - es (Falta):
  - en (Falta):
  <!-- Por qué hizo falta y a quién le dolía. Ejemplo: Los pescadores salían sin saber cuándo subía la marea. / Fishermen set out without knowing when the tide would rise. -->
- **resultado** (máx. 180)
  - es (Falta):
  - en (Falta):
  <!-- En qué quedó, quién lo usa o qué se aprendió. Ejemplo: Lo usan 40 familias cada mañana. / 40 families use it every morning. -->

### Lo que decidí (de 2 a 3)

- **decision-n-titulo** (máx. 35)
  - es (Falta):
  - en (Falta):
  <!-- Qué se eligió. Ejemplo: Funcionar sin internet / Work offline -->
- **decision-n-texto** (máx. 110)
  - es (Falta):
  - en (Falta):
  <!-- Por qué. Ejemplo: En el mar no hay señal, así que guarda la semana completa. / There is no signal at sea, so it stores the whole week. -->

### Cómo se usa (de 3 a 5; secundario, 3)

- **funcion-n-titulo** (máx. 30)
  - es (Falta):
  - en (Falta):
  <!-- Ejemplo: La marea de hoy / Today's tide -->
- **funcion-n-texto** (máx. 90)
  - es (Falta):
  - en (Falta):
  <!-- Qué logra la persona, no qué botón toca. Ejemplo: Se ve de un vistazo si conviene salir. / See at a glance whether to set out. -->

## 4. Números

### Cifras (de 2 a 3, opcional)

- **numero-n-cifra**
  - es (Falta):
  - en (Falta):
  <!-- Corta. Cambia el formato según el idioma. Ejemplo: 3.000 / 3,000 -->
- **numero-n-texto** (máx. 50)
  - es (Falta):
  - en (Falta):
  <!-- Ejemplo: avisos enviados al mes / alerts sent per month -->
- **numero-n-fuente** (Falta):
  <!-- De dónde sale. Sin fuente no se publica. Ejemplo: panel de envíos, noviembre de 2026 -->

## 5. Mapa del sistema

### Capas

<!--
Todo lo que tiene el sistema, comprobado en el código y con su tecnología. Si una parte no existe: "No tiene: motivo".
Después se elige qué va como isla. Las categorías y las piezas se explican en docs/arquitectura.md.
-->

- **capa-interfaz** (Falta):
  <!-- Lo que alguien ve y usa. Ejemplo: app móvil en Flutter -->
- **capa-logica** (Falta):
  <!-- Lo que aplica las reglas: API, tareas programadas. Ejemplo: API en FastAPI y una tarea que corre cada hora -->
- **capa-datos** (Falta):
  <!-- Donde se guarda la información. Ejemplo: PostgreSQL, y las fotos en Cloudinary -->
- **capa-ia** (Falta):
  <!-- Modelos y agentes, y para qué. Ejemplo: No tiene: la marea se calcula con una fórmula -->
- **capa-externos** (Falta):
  <!-- Lo que no es nuestro y se usa. Ejemplo: API de mareas y correo -->
- **capa-despliegue** (Falta):
  <!-- Cómo se publica y dónde corre. Ejemplo: GitHub Actions publica la API en Render -->

### Islas (de 3 a 7)

- **isla-n-id** (Falta):
  <!-- Corto y único, para nombrarla en las rutas. Ejemplo: app -->
- **isla-n-pieza** (Falta; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate):
  <!-- El dibujo que lleva encima; de él sale su categoría. Si ninguno sirve, se propone uno nuevo: docs/arquitectura.md. Ejemplo: movil -->
- **isla-n-nombre** (máx. 20)
  - es (Falta):
  - en (Falta):
  <!-- Ejemplo: App móvil / Mobile app -->
- **isla-n-tecnologia** (máx. 28)
  - es (Falta):
  - en (Falta):
  <!-- Comprobada en el código. Ejemplo: Flutter / Flutter -->
- **isla-n-funcion** (máx. 70)
  - es (Falta):
  - en (Falta):
  <!-- Ejemplo: Muestra la marea y avisa antes de que suba. / Shows the tide and warns before it rises. -->

### Pasos (de 3 a 4)

- **paso-n-texto** (máx. 50)
  - es (Falta):
  - en (Falta):
  <!-- Ejemplo: La API consulta la marea del día. / The API checks today's tide. -->
- **paso-n-ruta** (Falta; ruta):
  <!-- Por dónde caminan los pingüinos: ids de islas con ">" y rutas separadas por ",". Ejemplo: app > api, api > db -->

## 6. Medios

### Videos (1 o más)

- **video-n-plataforma** (Falta; opciones: navegador, celular):
  <!-- Los que hagan falta por plataforma, cada uno con una acción completa. En la landing y en la ficha pasan solos en este orden, y en el cine sale el primero: el más fuerte. Ejemplo: celular -->
- **video-n-pantalla** (Falta):
  <!-- Ejemplo: Inicio -->
- **video-n-accion** (Falta):
  <!-- Qué ocurre, de principio a fin. Ejemplo: abre la app, elige una playa y activa el aviso -->
- **video-n-medidas** (Falta):
  <!-- Navegador: 1280 × 800. Celular: 1080 × 2280. De 6 a 15 segundos, sin sonido y que termine como empieza. Ejemplo: 1080 × 2280 -->
- **video-n-archivo** (Falta):
  <!-- Ejemplo: video-celular.mp4 -->
- **video-n-titulo** (máx. 22)
  - es (Falta):
  - en (Falta):
  <!-- Cómo se llama en los controles, si hay más de uno. Ejemplo: Activar un aviso / Turn on an alert -->
- **video-n-alternativo**
  - es (Falta):
  - en (Falta):
  <!-- Lo que se ve, para quien no puede verlo. Ejemplo: Se elige una playa y se activa su aviso. / A beach is chosen and its alert turned on. -->

### Capturas (3 o más)

- **captura-n-funcion** (Falta; opciones: 1, 2, 3, 4, 5):
  <!-- A cuál de las funciones acompaña. Cada función lleva al menos una, y todas las que hagan falta. Ejemplo: 1 -->
- **captura-n-pantalla** (Falta):
  <!-- Ejemplo: Marea del día -->
- **captura-n-accion** (Falta):
  <!-- Qué debe verse en pantalla. Ejemplo: la curva del día con la hora actual marcada -->
- **captura-n-medidas** (Falta):
  <!-- Navegador: 1600 × 1000. Celular: 1080 × 2280. Ejemplo: 1080 × 2280 -->
- **captura-n-archivo** (Falta):
  <!-- Ejemplo: captura-1.png -->
- **captura-n-titulo** (máx. 28)
  - es (Falta):
  - en (Falta):
  <!-- Se lee bajo la captura, si la función tiene más de una. Ejemplo: Marea del día / Today's tide -->
- **captura-n-alternativo**
  - es (Falta):
  - en (Falta):
  <!-- Ejemplo: Curva de la marea con la hora actual marcada. / Tide curve with the current time marked. -->

## 7. Animaciones propias

- **animacion-cine** (Falta):
  <!-- Qué aparece alrededor del público al elegirlo. Ejemplo: redes y boyas junto a los asientos -->
- **animacion-orilla** (Falta):
  <!-- La escena propia del proyecto en su ficha y qué hacen los pingüinos. Ejemplo: un muelle con botes donde los pingüinos revisan la marea -->
- **animacion-suelo** (Falta):
  <!-- El rastro en el hielo de la ficha. Ejemplo: una soga con boyas que se mecen -->
- **animacion-lamina** (Falta; solo principal):
  <!-- La escena de su lámina en la landing. Si es secundario, se borra este campo. Ejemplo: un muelle con pingüinos pescando -->

## 8. Pendientes

<!-- La escribe `npm run projects -- --update` a partir de los estados. No se edita a mano. -->

## 9. Historial del documento

<!-- Una línea por cambio, lo más reciente primero. Ejemplo: - 2026-12-24: se crea el documento -->
