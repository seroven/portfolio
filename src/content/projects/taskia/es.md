---
# No editar: sale de docs/proyectos/taskia.md.
# Se escribe con: npm run projects -- --update
provenance: "Personal"
role: "Idea, diseño y desarrollo"
phrase: "Tutor de estudio con IA para niños, por chat y por voz."
problem: "Un niño con una duda no siempre tiene un profesor a mano, y muchas familias no pueden pagar uno particular."
outcome: "Quise que la IA dibujara los ejercicios en una pizarra. Las imágenes salían inconsistentes, así que la quité: con niños, prefiero menos funciones y menos errores."
decisions:
  - title: "Pistas, no respuestas"
    text: "El tutor guía paso a paso y no entrega la solución."
  - title: "Memoria corta y barata"
    text: "Un resumen del avance en cada mensaje gasta menos tokens sin perder el hilo."
  - title: "Conocer el costo real"
    text: "Registro el consumo de la API por usuario."
features:
  - title: "Estudiar conversando"
    text: "El niño escribe, habla o manda la foto de su cuaderno."
  - title: "Desafíos"
    text: "Exámenes generados por IA para practicar un tema."
  - title: "Las tareas de hoy"
    text: "El Campamento reúne lo que hay que entregar."
stats:
  - figure: "US$ 0,0022"
    text: "por mensaje del tutor"
  - figure: "Más de 10"
    text: "intentos antes de descartar la pizarra"
islands:
  "web":
    name: "Web de estudio"
    technology: "React"
    feature: "El chat, los desafíos y el Campamento."
  "api":
    name: "API"
    technology: "Express · Render"
    feature: "Arma cada pedido y cuida cuántos tokens se gastan."
  "ia":
    name: "Tutor"
    technology: "API de Gemini"
    feature: "Guía con pistas y no entrega la solución."
  "fot":
    name: "Fotos"
    technology: "Cloudinary"
    feature: "Las fotos del cuaderno que manda el niño."
  "db":
    name: "Base de datos"
    technology: "Supabase"
    feature: "Avance, resúmenes y consumo por usuario."
steps:
  - "El niño escribe, habla o manda una foto."
  - "El tutor recibe la duda y un resumen corto."
  - "Responde con una pista, no con la solución."
  - "El avance y el consumo quedan guardados."
videos:
  - title:
    altText:
screenshots:
  - title: "Chat del tutor"
    altText:
  - title: "Desafío"
    altText:
  - title: "Campamento"
    altText:
---
