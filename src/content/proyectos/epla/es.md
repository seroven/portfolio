---
# No editar: sale de docs/proyectos/epla.md.
# Se escribe con: npm run proyectos -- --actualizar
procedencia: "Grupo Flesan"
rol: "Desarrollo completo"
frase: "Gestión de riesgos en obra para una constructora."
problema: "Seguridad y Salud registraba los riesgos de cada obra en Excel, y las cargas pesadas de información tomaban de 2 a 3 minutos."
resultado: "La plataforma reemplazó el Excel. La primera versión funcional de la app estuvo lista en un día."
decisiones:
  - titulo: "Reportar donde ocurre el riesgo"
    texto: "Una app en Flutter, publicada en Android e iOS, para registrar desde la obra."
  - titulo: "Aceptar un simple mensaje"
    texto: "Un bot de IA en WhatsApp registra y clasifica los reportes automáticamente."
  - titulo: "Quitar la espera"
    texto: "Optimicé las cargas pesadas hasta dejarlas en segundos."
funciones:
  - titulo: "Todos los reportes en un lugar"
    texto: "Seguridad y Salud ve cada obra, su riesgo y su estado sin abrir un Excel."
    alternativo:
  - titulo: "Un reporte en pocos pasos"
    texto: "Obra, tipo de riesgo y foto, desde el celular."
    alternativo:
  - titulo: "El bot de WhatsApp"
    texto: "Escribes lo que viste y el bot lo convierte en un reporte clasificado."
    alternativo:
numeros:
  - cifra: "3.000"
    texto: "usuarios"
  - cifra: "~5.000"
    texto: "reportes al mes"
  - cifra: "2–3 s"
    texto: "en cargas que tomaban de 2 a 3 minutos"
islas:
  "app":
    nombre: "App móvil"
    tecnologia: "Flutter · Android e iOS"
    funcion: "Se registra el riesgo con su obra, su tipo y una foto."
  "bot":
    nombre: "Bot de WhatsApp"
    tecnologia: "WhatsApp"
    funcion: "Recibe el reporte como un mensaje cualquiera."
  "ia":
    nombre: "Clasificador"
    tecnologia: "IA"
    funcion: "Entiende el mensaje y le asigna un tipo de riesgo."
  "api":
    nombre: "API de EPLA"
    tecnologia:
    funcion: "Reúne los reportes que llegan de la app y del bot."
  "db":
    nombre: "Base de datos"
    tecnologia:
    funcion: "Guarda cada reporte con su obra y su estado."
  "web":
    nombre: "Panel web"
    tecnologia:
    funcion: "Seguridad y Salud revisa todas las obras en un lugar."
pasos:
  - "Se reporta desde la app o con un mensaje."
  - "La IA entiende el mensaje y lo clasifica."
  - "El reporte queda guardado."
  - "Seguridad y Salud lo ve en el panel."
videos:
  - null
  - null
---
