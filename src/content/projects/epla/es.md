---
# No editar: sale de docs/proyectos/epla.md.
# Se escribe con: npm run projects -- --update
provenance: "Grupo Flesan"
role: "Desarrollo completo"
phrase: "Gestión de riesgos en obra para una constructora."
problem: "Seguridad y Salud registraba los riesgos de cada obra en Excel, y las cargas pesadas de información tomaban de 2 a 3 minutos."
outcome: "La plataforma reemplazó el Excel. La primera versión funcional de la app estuvo lista en un día."
decisions:
  - title: "Reportar donde ocurre el riesgo"
    text: "Una app en Flutter, publicada en Android e iOS, para registrar desde la obra."
  - title: "Aceptar un simple mensaje"
    text: "Un bot de IA en WhatsApp registra y clasifica los reportes automáticamente."
  - title: "Quitar la espera"
    text: "Optimicé las cargas pesadas hasta dejarlas en segundos."
features:
  - title: "Todos los reportes en un lugar"
    text: "Seguridad y Salud ve cada obra, su riesgo y su estado sin abrir un Excel."
  - title: "Un reporte en pocos pasos"
    text: "Obra, tipo de riesgo y foto, desde el celular."
  - title: "El bot de WhatsApp"
    text: "Escribes lo que viste y el bot lo convierte en un reporte clasificado."
stats:
  - figure: "3.000"
    text: "usuarios"
  - figure: "~5.000"
    text: "reportes al mes"
  - figure: "2–3 s"
    text: "en cargas que tomaban de 2 a 3 minutos"
islands:
  "app":
    name: "App móvil"
    technology: "Flutter · Android e iOS"
    feature: "Se registra el riesgo con su obra, su tipo y una foto."
  "bot":
    name: "Bot de WhatsApp"
    technology: "WhatsApp"
    feature: "Recibe el reporte como un mensaje cualquiera."
  "ia":
    name: "Clasificador"
    technology: "IA"
    feature: "Entiende el mensaje y le asigna un tipo de riesgo."
  "api":
    name: "API de EPLA"
    technology:
    feature: "Reúne los reportes que llegan de la app y del bot."
  "db":
    name: "Base de datos"
    technology:
    feature: "Guarda cada reporte con su obra y su estado."
  "web":
    name: "Panel web"
    technology:
    feature: "Seguridad y Salud revisa todas las obras en un lugar."
steps:
  - "Se reporta desde la app o con un mensaje."
  - "La IA entiende el mensaje y lo clasifica."
  - "El reporte queda guardado."
  - "Seguridad y Salud lo ve en el panel."
videos:
  - title:
    altText:
  - title:
    altText:
screenshots:
  - title: "Panel de reportes"
    altText:
  - title: "Nuevo reporte"
    altText:
  - title: "Conversación con el bot"
    altText:
---
