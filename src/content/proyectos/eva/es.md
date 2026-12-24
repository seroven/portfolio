---
# No editar: sale de docs/proyectos/eva.md.
# Se escribe con: npm run proyectos -- --actualizar
procedencia: "Grupo Flesan"
rol:
frase: "Mesa de ayuda que mide cuánto tarda cada área en resolver."
problema:
resultado:
decisiones:
  - titulo: "Medir solo las horas hábiles"
    texto: "El plazo corre de lunes a viernes, de 9 a 6. Las noches y los fines de semana no cuentan."
  - titulo: "Separar el tiempo por área"
    texto: "Si un ticket cambia de área, cada una responde por lo suyo."
  - titulo: "Abrirla a otros sistemas"
    texto: "Una API permite crear y seguir tickets desde otras aplicaciones."
funciones:
  - titulo: "Tablero por estado"
    texto: "Los tickets avanzan de abierto a cerrado y se ve quién los tiene."
    alternativo:
  - titulo: "Formulario configurable"
    texto: "Cada área define los campos que necesita."
    alternativo:
  - titulo: "Cumplimiento de plazos"
    texto: "Un panel muestra qué se resolvió a tiempo."
    alternativo:
numeros: []
islas:
  "web":
    nombre: "Portal"
    tecnologia: "React · TypeScript"
    funcion: "Crear tickets, atenderlos y ver los reportes."
  "ext":
    nombre: "Otros sistemas"
    tecnologia: "API de integración"
    funcion: "Crean y siguen tickets sin entrar al portal."
  "api":
    nombre: "API de EVA"
    tecnologia: "FastAPI"
    funcion: "Aplica las reglas y mueve cada ticket."
  "rel":
    nombre: "Reloj de plazos"
    tecnologia: "Python"
    funcion: "Suma solo las horas hábiles de cada área."
  "cor":
    nombre: "Avisos"
    tecnologia: "Correo"
    funcion: "Avisa cuando un ticket cambia."
  "db":
    nombre: "Base de datos"
    tecnologia: "PostgreSQL"
    funcion: "Guarda tickets, mensajes e historial."
pasos:
  - "La solicitud llega del portal o de otro sistema."
  - "La API la guarda y envía el aviso."
  - "El reloj cuenta solo las horas hábiles."
  - "El portal muestra quién cumple su plazo."
videos:
  - null
---
