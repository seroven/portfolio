---
# No editar: sale de docs/proyectos/eva.md.
# Se escribe con: npm run projects -- --update
provenance: "Grupo Flesan"
role:
phrase: "Mesa de ayuda que mide cuánto tarda cada área en resolver."
problem:
outcome:
decisions:
  - title: "Medir solo las horas hábiles"
    text: "El plazo corre de lunes a viernes, de 9 a 6. Las noches y los fines de semana no cuentan."
  - title: "Separar el tiempo por área"
    text: "Si un ticket cambia de área, cada una responde por lo suyo."
  - title: "Abrirla a otros sistemas"
    text: "Una API permite crear y seguir tickets desde otras aplicaciones."
features:
  - title: "Tablero por estado"
    text: "Los tickets avanzan de abierto a cerrado y se ve quién los tiene."
  - title: "Formulario configurable"
    text: "Cada área define los campos que necesita."
  - title: "Cumplimiento de plazos"
    text: "Un panel muestra qué se resolvió a tiempo."
stats: []
islands:
  "web":
    name: "Portal"
    technology: "React · TypeScript"
    feature: "Crear tickets, atenderlos y ver los reportes."
  "ext":
    name: "Otros sistemas"
    technology: "API de integración"
    feature: "Crean y siguen tickets sin entrar al portal."
  "api":
    name: "API de EVA"
    technology: "FastAPI"
    feature: "Aplica las reglas y mueve cada ticket."
  "rel":
    name: "Reloj de plazos"
    technology: "Python"
    feature: "Suma solo las horas hábiles de cada área."
  "cor":
    name: "Avisos"
    technology: "Correo"
    feature: "Avisa cuando un ticket cambia."
  "db":
    name: "Base de datos"
    technology: "PostgreSQL"
    feature: "Guarda tickets, mensajes e historial."
steps:
  - "La solicitud llega del portal o de otro sistema."
  - "La API la guarda y envía el aviso."
  - "El reloj cuenta solo las horas hábiles."
  - "El portal muestra quién cumple su plazo."
videos:
  - title:
    altText:
screenshots:
  - title: "Tablero"
    altText:
  - title: "Nuevo ticket"
    altText:
  - title: "Panel de plazos"
    altText:
---
