# Decisiones

Cada decisión con su motivo. Lo más reciente va primero.

## 2026-12-27

- **Producción falla con cualquier campo pendiente, no solo con tecnologías.** Lo pide el plan, y con los siete proyectos completos ya no estorba. Reemplaza lo decidido el 25.
- **Un código pequeño en Cloudflare entrega los videos.** Es la única parte que no es un archivo estático, y solo recibe los `.mp4`: Safari pide los videos por trozos y Cloudflare no lo hace solo. El plan gratuito admite 100 000 pedidos al día; si se pasaran, fallarían los videos y no las páginas.
- **La lista de scripts permitidos se calcula al compilar.** Escrita a mano se rompería con cada cambio. Los estilos en línea sí se permiten, porque cada escena pone ahí sus lugares y colores.

## 2026-12-26

- **El candado de `production` está en GitHub y no en Cloudflare.** Como `production` recibe el mismo commit que ya se revisó en `staging`, basta con exigir ahí las 13 revisiones: no hacen falta claves ni cambiar cómo se publica. Una prueba que pasa recién al segundo intento sale en verde y no bloquea; se revisa aparte.
- **Este portafolio entra como proyecto, con el nombre Seroven, y sale Vocalis.** Lo decidió Sebastián: Vocalis fue de un fin de semana y ya no lo usa, y este se puede comprobar entero. Cuenta también cómo se hizo: el prototipo, las reglas, la skill y el trabajo con IA, que se dice de frente. Reemplaza la idea de no incluirlo.
- **El rol es una lista cerrada de tres cargos, como el estado.** Lo pidió Sebastián: con texto libre, cada ficha lo decía distinto. Son Desarrollador Fullstack, Arquitecto y Desarrollador Fullstack, y Fundador y Desarrollador Fullstack. Cuándo va cada rol y cada estado está en la plantilla.

## 2026-12-25

- **La ficha de FBS muestra cómo trabaja el equipo, no sus pantallas.** Lo valioso es que muchas aplicaciones avancen a la vez sin pisarse. Su mapa es la excepción: sigue un cambio desde que se programa hasta que se publica. Reemplaza lo decidido antes para el ERP, que era mostrar el sistema en uso.
- **El mapa suma la pieza `gate`,** una barrera que aprueba o bloquea. Ninguna pieza representaba un control, y sirve para otros proyectos.
- **El video en grande siempre lleva los mismos controles, de un solo aparato.** Lo pidió Sebastián: aunque la ficha tenga dos listas, en grande se ve una, como en EVA. Se cierra con una ✕ y no con la palabra, porque un video puede llamarse "Cerrar".
- **Las cifras de EPLA son de su momento de mayor uso.** La fuente de cada una está en su documento. La app se presenta como "para Android e iOS", sin decir "publicada", hasta que esté en las tiendas.
- **Videos y capturas no tienen tope por proyecto**. Las plataformas son extensas y una sola imagen no las cuenta. Qué se muestra se elige al llenar cada proyecto. Cada video dura 15 segundos como mucho.
- **Las capturas se pasan a mano y los videos solos**. Una captura se lee a su ritmo; un video ya se mueve. Los botones van debajo, con el nombre y cuántas hay, y no encima, para no tapar la imagen. Con una sola no hay controles.
- **Los videos de la ficha llevan siempre flechas, tengan los que tengan.** Lo pidió Sebastián. Antes, con 4 o menos había un botón con el nombre de cada uno, y EVA se veía distinta de las demás.
- **En el cine sale solo el primer video.** Ahí se invita a entrar; lo demás está en la ficha.
- **Todo nombre del código va en inglés.** Lo pidió Sebastián: el repositorio es público y apunta a trabajos en el extranjero. Se hizo antes del contenido y del despliegue, cuando costaba menos. Reemplaza la regla de nombrar en español.
- **La documentación, los comentarios y los campos de los documentos de proyecto siguen en español.** `scripts/content.ts` y `scripts/document.ts` traducen entre el documento y el código. Las piezas del mapa sí van en inglés también en el documento, porque son nombres del catálogo.
- **En el mapa habla el pingüino.** El nombre de la isla va suelto sobre el agua y la descripción sale en un globo. Cambia el prototipo a pedido de Sebastián: el cartel era pesado y al abrirse saltaba. Se comparó con otras dos opciones, sin caja y placa fina.
- **La isla se abre al pasar el mouse, y con un toque en pantallas táctiles.** El clic con mouse no hace nada. Con teclado se abre al enfocarla.
- **Cada pingüino tiene tres nombres, y le toca uno por visita.** Se sortea por separado para cada tipo de isla. Cambiarlo cada vez que se abre parecería un error. Sin 3D no salen, porque no se ve al pingüino.
- **El correo no se escribe en la página: solo se obtiene con el botón de copiar.** Lo pidió Sebastián. En el HTML va codificado, para que no lo recojan los robots más simples. Sin JavaScript quedan las redes y el CV.
- **La arquitectura se describe igual en todos los proyectos:** seis categorías, con el despliegue como una más, y cada pieza del mapa pertenece a una. Antes las piezas eran una lista suelta y nada preguntaba por el despliegue. Está en [arquitectura.md](arquitectura.md).
- **Lo que no tiene pieza no se fuerza en otra:** se propone una pieza o una categoría, y Sebastián la aprueba.
- **El mapa admite hasta 7 islas.** Con 6, EPLA y EVA no tenían lugar para su despliegue. Reemplaza el máximo del prototipo.
- **La grúa reúne cómo se publica y dónde corre.** Separarlo gastaría dos islas en lo mismo.

## 2026-12-24

- **El correo de contacto se pone al compilar, no en el repositorio**, que es público. Va en `CONTACT_EMAIL`; sin él se ve la marca de pendiente y producción no compila.
- **Los estudios van en la capa más honda**, con el puesto más antiguo, que es donde caen por fecha. El prototipo no los mostraba.
- **La experiencia va en un archivo con los dos idiomas juntos**, como las habilidades, y no en uno por idioma: así no se desfasan.
- **Producción no se publica con tecnologías "Por confirmar".** Lo pide el plan. Se revisa al compilar con `DEPLOYMENT=production`, que en Cloudflare solo cuenta en la rama `production`; `staging` sigue compilando para poder ver el avance.
- **Con menos movimiento, el mapa muestra el paso ya recorrido.** No camina nadie, pero elegir un paso sigue marcando su camino.
- **"Por dentro" es primero texto y después mapa.** Las piezas, sus tecnologías y los pasos están en el HTML. El mapa 3D se monta encima, y sin WebGL queda el texto.
- **Cada captura es un enlace a su imagen.** Con JavaScript abre el visor; sin él, la imagen.
- **En el cine, con el mouse se elige al pasar y se entra con un clic.** Con el dedo, el primer toque elige y el segundo entra. Con el teclado se elige al enfocar y se entra con Enter.
- **La lista del cine son enlaces, y los de otras páginas también se alcanzan con Tab.** Al enfocarlos, la lista pasa a su página. Así quien usa lector de pantalla los tiene todos.
- **La pantalla del cine muestra el primer video de cada proyecto.** Es una sola pantalla de 16:10; el celular se ve en la ficha.
- **Los datos de los proyectos son de relleno hasta la fase de contenido.** Sebastián dará el detalle proyecto por proyecto: mientras tanto no hace falta preguntarle por lo que falte.
- **Go no se suma a las habilidades**, aunque esté en el CV.
- **El teléfono va solo en el CV**, no en la página.
- **Cada lámina tiene dos textos.** Al llegar, la frase, el rol y las tecnologías; a mitad de camino, la primera decisión y hasta dos cifras. El prototipo no mostraba el rol ni las tecnologías.
- **Las tecnologías principales son un campo aparte** (`tecnologias`, hasta 4). Las del mapa describen cada pieza y no sirven como lista corta.
- **Si dos cifras son largas, la lámina muestra solo la primera.** Juntas no entran en la columna. La ficha las lleva todas.
- **Los marcos vacíos reemplazan a las pantallas de ejemplo del prototipo** hasta que existan los videos. Inventar pantallas sería mostrar algo que no es el producto.
- **Atrás, dentro de la landing, vuelve a la posición exacta** con un recorrido de cámara. El prototipo iba al inicio de la sección.
- **Los estilos de una página ya visitada no se quitan.** Al volver se cargaban después de recuperar la posición, y la página se movía.
- **En un equipo muy lento, una transición dura como máximo 2,5 veces lo normal** y salta al final. El prototipo la alargaba sin límite.
- **El nombre y la barra salen cuando se abren las nubes**, como en el prototipo. Por un tiempo salieron al instante, y Sebastián pidió volver a lo aprobado. Un clic, una tecla o un desplazamiento los muestra enseguida, y si el 3D no llega salen solos a los 9 segundos.
- **La entrada sale al abrir la landing, y otra vez si se recarga estando arriba del todo.** Lo segundo lo pidió Sebastián: quien recarga ahí empieza de nuevo. Al navegar por el sitio no se repite. Quien llega por una ficha, a una sección o pidió menos movimiento no la ve. Cualquier clic, tecla o desplazamiento la acorta.
- **`#projects` es la última parada de la inmersión**, donde se lee "Proyectos", y cada lámina tiene el id de su proyecto.
- **Las secciones de la landing son `#skills`, `#projects`, `#experience` y `#contact`.** "Proyectos", en la barra, lleva al cine (`/projects`), como en el prototipo.
- **La barra se conserva al navegar** en vez de crearse en cada página, para que el pingüino no vuelva a empezar.
- **"Volver arriba" se esconde si taparía algo, salvo al subir.** En celular los textos van de lado a lado y, si nunca pudiera taparlos, casi no aparecería. Quien sube lo está buscando.
- **Sin archivo no hay botón de CV.** Es preferible a un enlace roto o a ofrecer el español a quien lee en inglés.
- **Al cambiar de idioma, lo que se está leyendo se queda en su sitio.** Los textos no miden lo mismo y la página saltaría. Al final de una página que se acorta puede moverse igual: no queda más que bajar.
- **Los atributos y el título de la pestaña se cambian con JavaScript.** No pueden llevar los dos idiomas a la vez, como el resto del texto. Sin JavaScript quedan en español, igual que la página.
- **El documento del proyecto manda sobre el contenido del sitio.** Los textos se generan desde él y los datos se comparan, para que no haya dos versiones que se contradigan. Cambia lo que decía el plan, que era editar el archivo del sitio.
- **El ambiente y el mapa de cada proyecto van en su `datos.ts`**, no con la escena: son datos, y así un proyecto nuevo no toca el motor.
- **Sin WebGL se ve una imagen por escena, no una por parada.** Las habilidades muestran la portada apagada y la experiencia, su superficie. Son 30 imágenes y 350 KB en el repositorio; una por parada las triplicaría para muy pocos visitantes.
- **Límites de los medios:** 3 MB por video, 2 MB por captura y 250 KB por portada. Los videos van en MP4, que es lo que todos los navegadores leen. Los revisa `npm run media`.
- **El motivo de una ambientación va en el documento de su proyecto**, no aquí, para que un agente pueda rehacer la ficha leyendo un solo archivo.
- **Buscadores y vistas previas, solo en español.** El idioma no tiene dirección propia.
- **Solo producción sale en buscadores.** El resto lleva `noindex`. `robots.txt` no bloquea: el buscador tiene que poder leer esa marca.
- **La imagen de compartir lleva la escena y el nombre, no textos del proyecto.** Así no envejece cuando cambia el contenido.
- **Los proyectos principales llegan a 5 funciones y 350 palabras.** Con 3 quedaba fuera parte de lo importante, y alargar los párrafos cansa a quien lee rápido. Los secundarios siguen en 3 y 250.
- **La landing no lleva controles de video.** Sebastián la prefiere limpia: ahí los videos de cada proyecto pasan solos, en el mismo orden que en la ficha. El costo es que en la landing no se pueden detener con un botón, que es lo que piden las pautas de accesibilidad. Con menos movimiento no arrancan, y si se pausan en el cine o en una ficha siguen en pausa en todo el sitio.
- **La etiqueta dice solo "Demostración con datos ficticios".** Se descartó sumarle "Sistema privado": quedaba muy larga.
- **La pausa es para los videos, no para el 3D.** Las escenas se detienen con la preferencia de menos movimiento del equipo.
- **La composición depende de la forma de la pantalla, no solo del ancho.** Con el corte único de 800 px, un celular echado recibía el diseño de computadora sin alto para mostrarlo, y en una tableta de pie el texto caía sobre el dibujo. El prototipo no resolvía esos tamaños; en computadora y en celular de pie se sigue viendo igual que él.
- **El límite de "echada" es 560 px de alto.** Cubre los celulares y un monitor de 1920 × 1080 con zoom al 200 %, sin alcanzar a una laptop con las barras del navegador.
- **Pasarse del total de palabras no detiene la compilación** mientras los textos estén por afinar.
- **Estilos con CSS propio y variables, sin librería.** El aspecto es a medida: una librería obligaría a deshacer el suyo.
- **Las tipografías se alojan en el sitio.** Son las versiones oficiales con los caracteres de español e inglés, 33 KB entre las dos, con su licencia al lado. No se pide nada a servidores ajenos.
- **La página responde aunque la escena tarde.** Los sombreadores se compilan sin bloquear y mientras tanto se ve un fondo con los colores de la escena. En Firefox eso retrasa la escena cerca de un segundo frente a compilar bloqueando: se prefiere poder leer y hacer clic desde el principio.
- **Al terminar cada navegación, la dirección se ajusta a la página que se ve.** Si se vuelve atrás justo mientras entra otra, el router de Astro puede dejar la dirección de una con el contenido de la otra. Lo corrige `src/transitions/address.ts`.
- **El motor se comprobó contra el prototipo píxel por píxel.** Se compararon 74 vistas, en computadora y celular, con la misma semilla y el mismo instante: todas salieron idénticas. Esa comparación no queda en las pruebas, porque el prototipo solo existe en local.
- **Las nubes de la portada usan una imagen, `nubes.webp`.** Guarda la silueta y la luz de cada nube, y los colores los pone el sombreador. Viene del prototipo y es la única excepción al arte dibujado por código; no es de terceros.
- **Un ambiente nunca sabe qué proyecto lleva encima**, ni al revés. Así cualquier escena funciona sobre cualquier ambiente.
- **El viento de la orilla pertenece al ambiente ventisca**, no a EVA como en el prototipo.
- **Si el equipo no llega a 60 cuadros por segundo, baja a 30 parejos.** Se nota menos que los saltos. Se decide por escena, para que una pesada no frene a las demás.
- **Solo si tampoco sostiene 30 se baja la calidad:** píxeles 1,5 veces más grandes y sombras en cuadros alternos, hasta recargar. Es lo que más ayudó sin tarjeta gráfica (de 26 a unos 50 cuadros en la prueba). No se quitan partículas ni animaciones: el recorte ya alcanza y así no falta nada del prototipo.
- **Con menos movimiento no hay ciclo.** Cada escena se dibuja quieta y ya armada, y solo se repite al desplazarse o cambiar de tamaño.
- **La escena de la orilla tiene su propio campo en el template** (`animacion-orilla`). Es lo más propio de cada ficha y no cabía en los demás.
- **El video web se graba en 1280 × 800 y la captura web en 1600 × 1000.** En celular, ambos en 1080 × 2280.
- **Cada campo lleva su estado en cada idioma.** El español puede estar definido y el inglés faltar.
- **Un texto "Por afinar" que supera su máximo solo avisa; uno "Definido" falla.** Los textos de referencia se van a rehacer, pero nada aprobado puede pasarse.
- **La lista de pendientes la escribe el script** a partir de los estados, para que nunca los contradiga.
- **En los permisos se anota solo si están concedidos.** Quién los dio se queda en Notion, porque el repositorio es público.
- **Las cantidades por ficha:** de 2 a 3 decisiones, 3 funciones (después, hasta 5 en los principales), de 3 a 6 islas (después, hasta 7) y de 3 a 4 pasos. Es lo que ya usan los siete proyectos del prototipo.
- **Se navega con `ClientRouter` de Astro, con una dirección real por página.** La prueba técnica de `/lab` funcionó: sin destellos, sin reiniciar la escena y con el video en marcha. No hace falta la alternativa de una sola aplicación con History API.
- **Un solo renderizador WebGL, fuera del documento.** Cada página trae lienzos 2D y el motor copia la imagen en ellos, como en el prototipo. Cambiar de página no toca el contexto WebGL. El motor dibuja en `astro:after-swap`, antes de que se vea la página nueva; sin eso hay destello.
- **Las transiciones entre páginas son propias, no las del navegador.** Las del navegador congelan las dos páginas en una foto: el agua se detiene y la cámara del cine no puede acercarse. Aquí la página que se va sigue viva en una caja aparte hasta el final, como en el prototipo, y funciona igual en navegadores sin esa función. El video usa `transition:persist`: es el mismo elemento y no se corta; lo que vuela es una copia cuadro a cuadro.
- **El idioma se copia en `astro:before-swap`.** Astro reemplaza los atributos de `<html>` al navegar y, sin esto, la página volvería a español.
- **Las direcciones se escriben siempre en inglés**, como `/projects/epla`, aunque Notion las ponga en español. El público principal es del extranjero.
- **El idioma no cambia la ruta.** Cada página tiene una sola dirección y no existe `/en`. La primera visita usa el idioma del navegador (español si está en español, inglés en cualquier otro caso); después manda lo que elija el visitante, guardado en `localStorage` con la clave `idioma`. Reemplaza la idea anterior de rutas separadas. A cambio, buscadores y vistas previas usan solo el español.
- **Los dos idiomas van en el HTML y se muestra uno.** Un script en línea fija `<html lang>` antes de que aparezca el contenido y el CSS oculta el otro idioma. Así no hay destello, el cambio no recarga la página y sin JavaScript se ve en español.
- **El idioma se cambia con una sola bandera en la barra.** Muestra el idioma activo (España o Estados Unidos), se dibuja por código en pixel art y lleva tooltip. Va a la derecha de Contacto y, en celular, junto a "Menú".
- **Los máximos de texto se definen solo en [`plantillas/proyecto.md`](plantillas/proyecto.md).** La validación los lee de ahí, para no mantener dos listas.
- **La ficha mantiene el tope de 250 palabras** (después, 350 en los principales), aunque la suma de los máximos por campo permita más. Los textos del prototipo que lo superan se recortan al rehacerlos.
- **`docs/proyectos/` manda sobre `src/content/proyectos/`.** Un script avisa si difieren.
- **La prueba técnica de transiciones va antes que los templates.** Es el mayor riesgo y puede cambiar la arquitectura.
- **Las métricas que ya están en el CV se pueden publicar.** Las capturas y los videos usan información ficticia.
- **TypeScript se queda en la versión 6.** `@astrojs/check` y `typescript-eslint` todavía no admiten la 7.

## Del prototipo

Decisiones tomadas:

- **Todo el arte se genera por código.** Da identidad propia y evita licencias y recursos de terceros. Las tipografías son la excepción.
- **El fondo acompaña y no compite con el contenido.** Un reclutador debe encontrar rápido lo que busca.
- **En la ficha, lo primero que se ve es el proyecto.** Una animación por delante retrasa lo importante.
- **Las nubes aparecen solo en la entrada**, durante 2,5 segundos. Repetidas al navegar resultaban pesadas.
- **Hay hasta 5 proyectos principales**, en la landing y el cine. Los secundarios van solo en el cine. Así la landing no se alarga.
- **El sitio es estático.** No necesita servidor ni base de datos, y agregar un proyecto es editar archivos.

Ideas descartadas:

- **Nubes u otra capa que tape toda la pantalla al navegar.** Cansa y corta el recorrido.
- **Texto dentro de las transiciones.** No da tiempo de leerlo.
- **Filtros en el listado.** Con tan pocos proyectos no ayudan.
- **Panel administrativo.** Los archivos por proyecto lo reemplazan.
- **La misma animación para todos los proyectos.** Les quita identidad.
