---
# No editar: sale de docs/proyectos/seima.md.
# Se escribe con: npm run projects -- --update
provenance: "Negocio familiar"
role: "De punta a punta"
phrase: "Web y app para un negocio de servicios generales, el de mi papá."
problem: "El negocio necesitaba mostrar sus obras, pero las fotos nunca me llegaban. Una web que dependiera de mí se iba a quedar vieja."
outcome: "Mi papá subió solo su primera obra y dice que es tan fácil como publicar en Facebook."
decisions:
  - title: "Que no dependa de mí"
    text: "Mi papá tiene su propia app y publica cada obra sin ayuda."
  - title: "Web rápida"
    text: "Astro, con React solo donde hay interacción."
  - title: "Publicación automática"
    text: "Lo que sube en la app dispara el despliegue de la web."
features:
  - title: "Catálogo de obras"
    text: "Cada trabajo con sus fotos, para personas y para empresas."
  - title: "Publicar una obra"
    text: "Título, categoría y fotos. Nada más."
  - title: "Cotizador guiado"
    text: "El cliente arma su pedido paso a paso en vez de llenar un formulario."
stats: []
islands:
  "app":
    name: "App de mi papá"
    technology:
    feature: "Título, categoría y fotos de la obra. Nada más."
  "api":
    name: "API"
    technology: "Express"
    feature: "Recibe la obra y la reparte a cada lugar."
  "db":
    name: "Base de datos"
    technology: "PostgreSQL"
    feature: "Guarda los datos de cada obra."
  "fot":
    name: "Fotos"
    technology: "Cloudinary"
    feature: "Guarda las imágenes y las entrega en el tamaño justo."
  "ren":
    name: "Publicación"
    technology: "Render"
    feature: "Vuelve a construir la web cuando hay una obra nueva."
  "web":
    name: "Web pública"
    technology: "Astro · React · Cloudflare"
    feature: "Carga rápido porque sale ya construida."
steps:
  - "Mi papá sube la obra desde su app."
  - "La API guarda los datos y las fotos."
  - "Le avisa a Render que hay algo nuevo."
  - "La web se actualiza sola, sin mi ayuda."
videos:
  - title:
    altText:
  - title:
    altText:
screenshots:
  - title: "Página de proyectos"
    altText:
  - title: "Nueva obra"
    altText:
  - title: "Cotizador"
    altText:
---
