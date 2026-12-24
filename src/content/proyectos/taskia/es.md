---
# No editar: sale de docs/proyectos/taskia.md.
# Se escribe con: npm run proyectos -- --actualizar
procedencia: "Personal"
rol: "Idea, diseño y desarrollo"
frase: "Tutor de estudio con IA para niños, por chat y por voz."
problema: "Un niño con una duda no siempre tiene un profesor a mano, y muchas familias no pueden pagar uno particular."
resultado: "Quise que la IA dibujara los ejercicios en una pizarra. Las imágenes salían inconsistentes, así que la quité: con niños, prefiero menos funciones y menos errores."
decisiones:
  - titulo: "Pistas, no respuestas"
    texto: "El tutor guía paso a paso y no entrega la solución."
  - titulo: "Memoria corta y barata"
    texto: "Un resumen del avance en cada mensaje gasta menos tokens sin perder el hilo."
  - titulo: "Conocer el costo real"
    texto: "Registro el consumo de la API por usuario."
funciones:
  - titulo: "Estudiar conversando"
    texto: "El niño escribe, habla o manda la foto de su cuaderno."
    alternativo:
  - titulo: "Desafíos"
    texto: "Exámenes generados por IA para practicar un tema."
    alternativo:
  - titulo: "Las tareas de hoy"
    texto: "El Campamento reúne lo que hay que entregar."
    alternativo:
numeros:
  - cifra: "US$ 0,0022"
    texto: "por mensaje del tutor"
  - cifra: "Más de 10"
    texto: "intentos antes de descartar la pizarra"
islas:
  "web":
    nombre: "Web de estudio"
    tecnologia: "React"
    funcion: "El chat, los desafíos y el Campamento."
  "api":
    nombre: "API"
    tecnologia: "Express · Render"
    funcion: "Arma cada pedido y cuida cuántos tokens se gastan."
  "ia":
    nombre: "Tutor"
    tecnologia: "API de Gemini"
    funcion: "Guía con pistas y no entrega la solución."
  "fot":
    nombre: "Fotos"
    tecnologia: "Cloudinary"
    funcion: "Las fotos del cuaderno que manda el niño."
  "db":
    nombre: "Base de datos"
    tecnologia: "Supabase"
    funcion: "Avance, resúmenes y consumo por usuario."
pasos:
  - "El niño escribe, habla o manda una foto."
  - "El tutor recibe la duda y un resumen corto."
  - "Responde con una pista, no con la solución."
  - "El avance y el consumo quedan guardados."
videos:
  - null
---
