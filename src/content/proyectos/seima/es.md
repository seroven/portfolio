---
# No editar: sale de docs/proyectos/seima.md.
# Se escribe con: npm run proyectos -- --actualizar
procedencia: "Negocio familiar"
rol: "De punta a punta"
frase: "Web y app para un negocio de servicios generales, el de mi papá."
problema: "El negocio necesitaba mostrar sus obras, pero las fotos nunca me llegaban. Una web que dependiera de mí se iba a quedar vieja."
resultado: "Mi papá subió solo su primera obra y dice que es tan fácil como publicar en Facebook."
decisiones:
  - titulo: "Que no dependa de mí"
    texto: "Mi papá tiene su propia app y publica cada obra sin ayuda."
  - titulo: "Web rápida"
    texto: "Astro, con React solo donde hay interacción."
  - titulo: "Publicación automática"
    texto: "Lo que sube en la app dispara el despliegue de la web."
funciones:
  - titulo: "Catálogo de obras"
    texto: "Cada trabajo con sus fotos, para personas y para empresas."
    alternativo:
  - titulo: "Publicar una obra"
    texto: "Título, categoría y fotos. Nada más."
    alternativo:
  - titulo: "Cotizador guiado"
    texto: "El cliente arma su pedido paso a paso en vez de llenar un formulario."
    alternativo:
numeros: []
islas:
  "app":
    nombre: "App de mi papá"
    tecnologia:
    funcion: "Título, categoría y fotos de la obra. Nada más."
  "api":
    nombre: "API"
    tecnologia: "Express"
    funcion: "Recibe la obra y la reparte a cada lugar."
  "db":
    nombre: "Base de datos"
    tecnologia: "PostgreSQL"
    funcion: "Guarda los datos de cada obra."
  "fot":
    nombre: "Fotos"
    tecnologia: "Cloudinary"
    funcion: "Guarda las imágenes y las entrega en el tamaño justo."
  "ren":
    nombre: "Publicación"
    tecnologia: "Render"
    funcion: "Vuelve a construir la web cuando hay una obra nueva."
  "web":
    nombre: "Web pública"
    tecnologia: "Astro · React · Cloudflare"
    funcion: "Carga rápido porque sale ya construida."
pasos:
  - "Mi papá sube la obra desde su app."
  - "La API guarda los datos y las fotos."
  - "Le avisa a Render que hay algo nuevo."
  - "La web se actualiza sola, sin mi ayuda."
videos:
  - null
  - null
---
