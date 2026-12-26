# Diseño

El sitio es un paisaje polar en pixel art, dibujado por código. El fondo acompaña; lo que se lee y lo que se toca va siempre por delante.

Los valores salen del prototipo aprobado y viven en `src/styles/variables.css`; una prueba avisa si un componente escribe un color o un tamaño de letra a mano. Todas las piezas se ven, sobre los 5 ambientes, en `/lab/components`. Las capturas de referencia están en [`capturas/`](capturas/), en computadora (1440 × 900) y celular (390 × 844).

## Colores base

| Nombre   | Valor     | Uso                                      |
| -------- | --------- | ---------------------------------------- |
| `papel`  | `#fffdf4` | Texto sobre fondos oscuros y superficies |
| `snow`   | `#e9f1ec` | Hielo, botón secundario                  |
| `tinta`  | `#0f1c2e` | Texto sobre fondos claros                |
| `sea`    | `#102740` | Fondo oscuro general                     |
| `orange` | `#f05a22` | Acento: foco, detalles y gorros          |

El naranja es el único acento. Marca lo que se puede hacer o lo que está activo, no decora.

## Los 5 ambientes

Cada ambiente define el fondo y el texto de la lámina, el fondo de la ficha y el borde de hielo que separa una lámina de la anterior.

| Ambiente         | Proyecto | Lámina    | Texto     | Ficha     | Borde     |
| ---------------- | -------- | --------- | --------- | --------- | --------- |
| Día              | EPLA     | `#102740` | `#fffdf4` | `#102740` | `#8fbfce` |
| Hielo blanco     | FBS      | `#e9f1ec` | `#0f1c2e` | `#e9f1ec` | `#8fbfce` |
| Ventisca         | EVA      | `#363b5a` | `#f7f5f2` | `#2b2f4a` | `#9a9fba` |
| Atardecer        | SEIMA    | `#5a2a33` | `#fff3dc` | `#4a2432` | `#f0bd92` |
| Noche con aurora | Taskia   | `#081227` | `#fffdf4` | `#0a1626` | `#3a6b94` |

El motor pinta cada material con 5 tonos, de oscuro a claro. Estos son los que más definen cada ambiente:

| Ambiente           | Nieve                                     | Mar                                       |
| ------------------ | ----------------------------------------- | ----------------------------------------- |
| Día y hielo blanco | `#5f93ad #8fbfce #c4dee2 #e9f1ec #fffdf4` | `#102740 #143049 #1b4059 #2b6179 #8fbfce` |
| Ventisca           | `#6a6f8e #9a9fba #c3c7d8 #dfe1ea #f7f5f2` | `#2b2f4a #363b5a #454b6c #62688a #a9adc6` |
| Atardecer          | `#a85a55 #d08a6c #f0bd92 #fbdcb4 #fff3dc` | `#5a2a33 #663038 #78393c #9a5048 #f0bd92` |
| Noche con aurora   | `#1c3a5e #27507a #3a6b94 #5a8fb0 #a5d2d8` | `#081227 #0b1a33 #102544 #17335a #5a8fb0` |

La aurora usa `#0b1a33 #0f3a4a #1a6a68 #3aa88a #9be8bc`. Hielo blanco comparte la paleta del día: cambian el terreno y el fondo, no los tonos.

Los proyectos principales no repiten ambiente. Los secundarios sí pueden hacerlo.

## Tipografías

- **Jersey 10:** títulos, botones, barra, cifras y nombres de islas. Siempre en peso 400, sin negrita simulada.
- **Figtree:** todo lo que se lee de corrido y el contenido de las pantallas de ejemplo. Texto base de 17 px con interlineado 1,5.

Los tamaños son fluidos. Por ejemplo, el nombre en la portada va de 54 a 128 px.

## Componentes

Están en `src/components/base`. Las páginas del sitio usan `SiteShell`, en `src/components/navigation`, que trae la barra, el menú y "Volver arriba". Toman los colores del ambiente en que se ponen: basta con `data-environment` en la sección.

| Componente                   | Para qué                                                                                                                      |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `Heading`                    | Títulos. El nivel y el tamaño se eligen por separado                                                                          |
| `Button`                     | Acciones. Es un enlace si lleva `href`                                                                                        |
| `Link`                       | Enlaces de texto; `loose` agranda la zona que se toca                                                                         |
| `Tag`, `Tags`                | Tecnologías: `plate` en listas compactas, `block` de hielo que flota                                                          |
| `Fact`                       | Una cifra con su explicación                                                                                                  |
| `BrowserFrame`, `PhoneFrame` | Marcos para capturas y videos. El cuadriculado se ve mientras carga                                                           |
| `Media`                      | Los videos de un proyecto, uno tras otro: ventana, celular o ambos                                                            |
| `SampleNote`                 | "Demostración con datos ficticios", en la lámina, el cine y la ficha. En la lámina `Media` le deja sitio debajo de la ventana |
| `Pager`                      | "1 de 3", el nombre y dos botones para pasar capturas o videos                                                                |
| `PlatformLabel`              | Web, móvil o ambas, con su ícono                                                                                              |
| `LanguageButton`             | La bandera de la barra, con su globo                                                                                          |
| `LocalText`, `ProjectText`   | Un texto en los dos idiomas: de la interfaz o de un proyecto                                                                  |
| `Pixels`                     | Un dibujo escrito por filas, donde cada letra es un píxel                                                                     |
| `CvButton`                   | Descarga el CV del idioma que se ve                                                                                           |
| `Icon`                       | Los íconos en píxeles. Las flechas van aquí: las tipografías no las incluyen                                                  |

Lo que aparece al bajar solo necesita `data-appear`. Las esquinas en escalones, la clase `clip`.

Todo texto contrasta al menos 4,5 a 1 con su fondo, o 3 a 1 si se ve de 24 px o más. Una prueba lo revisa en los 5 ambientes.

## Botones

Son bloques de píxeles con bisel: borde claro arriba de 4 px, borde oscuro abajo de 6 px y esquinas recortadas en escalones.

| Tipo       | Fondo     | Bisel claro | Bisel oscuro | Texto     |
| ---------- | --------- | ----------- | ------------ | --------- |
| Principal  | `#cf4315` | `#ff8a3c`   | `#7d2310`    | `#fffdf4` |
| Secundario | `#e9f1ec` | `#fffdf4`   | `#8fbfce`    | `#0f1c2e` |
| Oscuro     | `#1b3a54` | `#3f7896`   | `#0a1626`    | `#fffdf4` |

Sobre hielo blanco, el secundario pasa a `#c4dee2` con bisel `#5f93ad`, para no perderse en la nieve. El oscuro es para filtros y opciones que se quedan elegidas.

- Alto mínimo de 54 px, y de 50 px en la portada y el contacto del celular. Texto de 23 px.
- Al pasar el mouse suben 2 px. Al presionarlos bajan 3 px y el bisel se reduce.
- El foco del teclado siempre se ve, con un contorno de 3 px.
- Un solo botón principal por grupo.

## Barra

- Es una placa de hielo flotante de hasta 940 px: clara en la portada y oscura en el resto. Se esconde al bajar y vuelve al subir.
- La bandera del idioma va al final, a la derecha de Contacto. En celular va junto a "Menú".
- El tooltip de la bandera usa el mismo estilo de la barra.
- Marca la sección actual. En el cine y las fichas, "Proyectos".
- En la portada del celular no lleva placa ni nombre, porque el nombre ya se ve en grande.
- El pingüino pasea solo en computadora, y se queda quieto con menos movimiento.
- El menú de celular se cierra con Escape, al elegir o al tocar el fondo.
- "Volver arriba" aparece al empezar a bajar, salvo que tape un texto, un control o una captura. Al subir aparece siempre.

## Espacios

- Margen lateral: el mayor entre 4 % del ancho, 18 px y lo necesario para no pasar de 1400 px de contenido.
- Separación entre botones: 12 px, y de 7 a 10 px en celular.
- Las esquinas se recortan en escalones de 4 px (botones) o 3 px (barra y tooltip). No se usan esquinas redondeadas en la interfaz; solo en las pantallas de ejemplo.

## Tamaños de pantalla

La composición depende de la forma de la pantalla, no solo del ancho. `src/shapes.ts` lo decide para el código y los estilos repiten las mismas condiciones.

| Forma      | Cuándo                                         | Cómo se compone                                                                                          |
| ---------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Normal     | Más ancha que alta, con más de 560 px de alto  | El texto a un lado y la escena al otro                                                                   |
| En columna | Celular o tableta de pie                       | En habilidades y experiencia, la escena arriba y el texto debajo                                         |
| Echada     | Más ancha que alta, con 560 px de alto o menos | El texto a un lado, con letras medidas por el alto. El cine pone la lista y los detalles en dos columnas |

- Hasta 800 px de ancho, y sin estar echada, valen la barra, las láminas y el cine de celular.
- Un monitor con el zoom al 200 % se ve como una pantalla de la mitad: 1920 × 1080 pasa a ser echada.
- Al girar el celular se sigue en la misma parte de la landing.
- `tests/sizes.spec.ts` recorre 16 tamaños en los dos idiomas y falla si un texto se corta, se encima o queda tapado.

## Movimiento

- La entrada con nubes dura 2,5 segundos y solo ocurre al abrir la landing o al recargarla arriba del todo. El nombre y la barra aparecen cuando van al 62 %.
- Las transiciones entre vistas duran cerca de 1 segundo y se pueden interrumpir.
- Lo que comparten dos vistas viaja de una a otra. Lo que no comparten entra desde abajo con borde de hielo.

| De → a                                       | Qué pasa                                                      | Segundos    |
| -------------------------------------------- | ------------------------------------------------------------- | ----------- |
| Lámina ↔ su ficha, o el cine en ese proyecto | Vuelan la ventana y el nombre; lo demás se funde              | 0,95 / 0,85 |
| Otra parte de la landing → cine o ficha      | Sube con borde de hielo y sombra                              | 0,85        |
| Cine o ficha → una sección, por un enlace    | Baja, y los textos de la landing aparecen al llegar           | 0,8         |
| Cine ↔ ficha                                 | La cámara se acerca a la pantalla, o se aleja                 | 0,95 / 0,85 |
| Ficha → otra ficha                           | Sube empujando a la anterior; su nombre pasa a encabezado     | 1           |
| Dentro de la landing                         | La cámara va directa, sin pasar por las secciones de en medio | 1 a 1,75    |

- Si el visitante pidió menos movimiento, el cambio es inmediato.

## Accesibilidad

- **Foco:** al cambiar de página o de sección pasa al título al que se llegó, salvo que el visitante ya esté haciendo otra cosa (`src/navigation/focus.ts`).
- **Primer Tab:** ofrece "Saltar al contenido".
- **Videos:** se repiten solos. El cine y la ficha llevan un botón de pausa, que vale para todo el sitio; la landing va sin controles. Con menos movimiento no arrancan.
- **Capturas y videos ampliados:** crecen desde su lugar en la página y vuelven a él. Con menos movimiento aparecen al instante.
- **Sin WebGL:** cada escena es una imagen quieta hecha con el mismo motor, que solo se descarga en ese caso. Se rehacen con `npm run stills` al cambiar el arte o agregar un proyecto.
- **Contraste:** 4,5 en textos y 3 en títulos, contra lo que tienen detrás. Lo que puede quedar sobre algo claro lleva una sombra de su fondo.
- `tests/accessibility.spec.ts` pasa axe por todas las páginas y prueba lo anterior.

## Permitido y descartado

| Permitido                                             | Descartado                                               |
| ----------------------------------------------------- | -------------------------------------------------------- |
| Conos y cinta de obra en el suelo de EPLA             | La misma animación para todos los proyectos              |
| La ventana del proyecto que viaja del cine a la ficha | Nubes u otra capa que tape toda la pantalla al navegar   |
| Ver la aplicación en la primera pantalla de la ficha  | Abrir la ficha con una animación que retrase el proyecto |
| Banderas, pingüinos e íconos dibujados por código     | Emojis, íconos o ilustraciones de terceros               |
| Texto que aparece al llegar                           | Texto dentro de las transiciones                         |
