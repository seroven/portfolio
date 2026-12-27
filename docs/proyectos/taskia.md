# Taskia

## 1. Resumen

- **id** (Definido): taskia
- **nombre** (Definido): Taskia
- **tipo** (Definido; opciones: principal, secundario): principal
- **orden** (Definido; número): 5
- **ambiente** (Definido; opciones: día, hielo blanco, ventisca, atardecer, noche): noche
- **plataforma** (Definido; opciones: web, móvil, web y móvil): web
- **situacion** (Definido; opciones: en producción, en beta, en desarrollo, retirado): en beta
- **procedencia**
  - es (Definido): Personal
  - en (Definido): Personal
- **rol** (Definido; opciones: desarrollador fullstack, arquitecto y desarrollador fullstack, fundador y desarrollador fullstack): fundador y desarrollador fullstack
- **tecnologias** (Definido; de 1 a 4, separadas por comas): React, Express, Gemini, Supabase

### Enlaces (de 0 a 3)

- **enlace-1-tipo** (Definido; opciones: web, android, ios, repositorio): repositorio
- **enlace-1-url** (Definido): https://github.com/seroven/taskia

## 2. Permisos y límites

- **permiso** (Definido; opciones: no hace falta, concedido, pendiente): no hace falta
- **se-puede-mostrar** (Definido): toda la aplicación, con un explorador y un adulto inventados
- **no-debe-aparecer** (Definido): nombre, foto o datos de ningún menor de edad; la dirección del sitio de pruebas; el costo por mensaje, que falta medir
- **datos-ficticios** (Definido; opciones: sí, no): sí

## 3. Textos de la ficha

**Total de la ficha:** máx. 250 palabras por idioma, o 350 si es principal, sumando las secciones 3, 4 y 5.

- **frase** (máx. 90)
  - es (Definido): Tutor de estudio con IA para niños: guía con pistas, por chat o por voz.
  - en (Definido): An AI study tutor for kids: it guides with hints, by chat or by voice.
- **problema** (máx. 220)
  - es (Definido): Un niño con una duda no siempre tiene a quién preguntar, y muchas familias no pueden pagar un profesor particular. Una IA común le daría la tarea ya resuelta.
  - en (Definido): A kid with a question does not always have someone to ask, and many families cannot afford a private tutor. A regular AI would just hand over the solved homework.
- **resultado** (máx. 180)
  - es (Definido): Mi hermano fue el usuario piloto. Conversaba los temas con Taskia, repetía los desafíos hasta sacar la mejor nota y sus calificaciones mejoraron.
  - en (Definido): My brother was the pilot user. He talked topics through with Taskia, retried challenges until he got the top score, and his grades improved.

### Lo que decidí (de 2 a 3)

- **decision-1-titulo** (máx. 35)
  - es (Definido): Pistas, no respuestas
  - en (Definido): Hints, not answers
- **decision-1-texto** (máx. 110)
  - es (Definido): El tutor pregunta y guía paso a paso. Si resuelve el ejercicio por dentro, no se lo dice al niño.
  - en (Definido): The tutor asks and guides step by step. If it solves the exercise internally, it does not tell the kid.

- **decision-2-titulo** (máx. 35)
  - es (Definido): La IA no aprueba sola
  - en (Definido): The AI cannot pass a task alone
- **decision-2-texto** (máx. 110)
  - es (Definido): El servidor exige al menos 6 respuestas del niño antes de cerrar una tarea, y cada error suma otra.
  - en (Definido): The server requires at least 6 replies from the kid before closing a task, plus one for each mistake.

- **decision-3-titulo** (máx. 35)
  - es (Definido): Memoria corta
  - en (Definido): Short memory
- **decision-3-texto** (máx. 110)
  - es (Definido): Con cada mensaje viaja un resumen, no toda la conversación: gasta menos tokens y no pierde el hilo.
  - en (Definido): Each message carries a summary, not the whole chat: it uses fewer tokens and keeps the thread.

### Cómo se usa (de 3 a 5; secundario, 3)

- **funcion-1-titulo** (máx. 30)
  - es (Definido): Estudiar con pistas
  - en (Definido): Study with hints
- **funcion-1-texto** (máx. 90)
  - es (Definido): El niño escribe, habla o manda una foto del cuaderno, y Taskia responde con preguntas.
  - en (Definido): Kids type, talk or send a photo of their notebook, and Taskia replies with questions.

- **funcion-2-titulo** (máx. 30)
  - es (Definido): Aprender un tema
  - en (Definido): Learn a topic
- **funcion-2-texto** (máx. 90)
  - es (Definido): Cada mundo es un sistema solar: los cursos son planetas y los temas, sus lunas.
  - en (Definido): Each world is a solar system: courses are planets and topics are their moons.

- **funcion-3-titulo** (máx. 30)
  - es (Definido): Desafíos
  - en (Definido): Challenges
- **funcion-3-texto** (máx. 90)
  - es (Definido): La IA arma las preguntas solo con lo que el niño ya estudió, y corrige al final.
  - en (Definido): The AI writes questions only from what the kid has studied, and grades at the end.

- **funcion-4-titulo** (máx. 30)
  - es (Definido): Estudiar en equipo
  - en (Definido): Study as a team
- **funcion-4-texto** (máx. 90)
  - es (Definido): Cada tripulación gana experiencia al estudiar, sube de nivel y arma su nave.
  - en (Definido): Each crew earns experience by studying, levels up and builds its ship.

- **funcion-5-titulo** (máx. 30)
  - es (Definido): Acompañar en familia
  - en (Definido): Family support
- **funcion-5-texto** (máx. 90)
  - es (Definido): Un adulto ve el avance y pregunta cómo le fue, sin leer el chat del niño.
  - en (Definido): An adult sees the progress and asks how it went, without reading the kid’s chat.

## 4. Números

### Cifras (de 2 a 3, opcional)

## 5. Mapa del sistema

### Capas

- **capa-interfaz** (Definido): Web en React y TypeScript
- **capa-logica** (Definido): API en Express y TypeScript, y un proceso programado en GitHub Actions que resume el día
- **capa-datos** (Definido): PostgreSQL en Supabase, y las fotos en Cloudinary
- **capa-ia** (Definido): API de Gemini, para el tutor, los desafíos, la transcripción y la voz
- **capa-externos** (Definido): No tiene: los avisos por WhatsApp están previstos y todavía no se envían
- **capa-despliegue** (Definido): Render aloja la web y la API; por ahora es un entorno de pruebas, así que va sin isla

### Islas (de 3 a 7)

- **isla-1-id** (Definido): web
- **isla-1-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): web
- **isla-1-nombre** (máx. 20)
  - es (Definido): Web de estudio
  - en (Definido): Study web app
- **isla-1-tecnologia** (máx. 28)
  - es (Definido): React
  - en (Definido): React
- **isla-1-funcion** (máx. 70)
  - es (Definido): El estudio, los mundos, la tripulación y el panel familiar.
  - en (Definido): Study, worlds, crew and the family panel.

- **isla-2-id** (Definido): api
- **isla-2-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): api
- **isla-2-nombre** (máx. 20)
  - es (Definido): API
  - en (Definido): API
- **isla-2-tecnologia** (máx. 28)
  - es (Definido): Express · TypeScript
  - en (Definido): Express · TypeScript
- **isla-2-funcion** (máx. 70)
  - es (Definido): Arma cada pedido a la IA y decide cuándo se cierra una tarea.
  - en (Definido): Builds each AI request and decides when a task is closed.

- **isla-3-id** (Definido): ia
- **isla-3-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): ai
- **isla-3-nombre** (máx. 20)
  - es (Definido): Tutor
  - en (Definido): Tutor
- **isla-3-tecnologia** (máx. 28)
  - es (Definido): Gemini
  - en (Definido): Gemini
- **isla-3-funcion** (máx. 70)
  - es (Definido): Da pistas, crea desafíos, transcribe y lee en voz alta.
  - en (Definido): Gives hints, writes challenges, transcribes and reads aloud.

- **isla-4-id** (Definido): fot
- **isla-4-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): photos
- **isla-4-nombre** (máx. 20)
  - es (Definido): Fotos
  - en (Definido): Photos
- **isla-4-tecnologia** (máx. 28)
  - es (Definido): Cloudinary
  - en (Definido): Cloudinary
- **isla-4-funcion** (máx. 70)
  - es (Definido): Las fotos del cuaderno que manda el niño.
  - en (Definido): The notebook photos the kid sends.

- **isla-5-id** (Definido): db
- **isla-5-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): db
- **isla-5-nombre** (máx. 20)
  - es (Definido): Base de datos
  - en (Definido): Database
- **isla-5-tecnologia** (máx. 28)
  - es (Definido): PostgreSQL · Supabase
  - en (Definido): PostgreSQL · Supabase
- **isla-5-funcion** (máx. 70)
  - es (Definido): El avance, los resúmenes y el consumo de IA por usuario.
  - en (Definido): Progress, summaries and AI usage per user.

- **isla-6-id** (Definido): res
- **isla-6-pieza** (Definido; opciones: web, mobile, form, mic, lighthouse, api, clock, rules, db, photos, doc, ai, chat, email, antenna, music, lyrics, crane, gate): clock
- **isla-6-nombre** (máx. 20)
  - es (Definido): Resumen del día
  - en (Definido): Daily summary
- **isla-6-tecnologia** (máx. 28)
  - es (Definido): GitHub Actions
  - en (Definido): GitHub Actions
- **isla-6-funcion** (máx. 70)
  - es (Definido): Cada noche resume lo que hizo el niño, para su familia.
  - en (Definido): Every night it sums up the kid’s day for the family.

### Pasos (de 3 a 4)

- **paso-1-texto** (máx. 50)
  - es (Definido): El niño escribe, habla o manda una foto.
  - en (Definido): The kid types, talks or sends a photo.
- **paso-1-ruta** (Definido; ruta): web > api, api > fot

- **paso-2-texto** (máx. 50)
  - es (Definido): El tutor recibe la duda y un resumen corto.
  - en (Definido): The tutor gets the question and a short summary.
- **paso-2-ruta** (Definido; ruta): db > api > ia

- **paso-3-texto** (máx. 50)
  - es (Definido): Vuelve una pista, no la solución.
  - en (Definido): A hint comes back, not the solution.
- **paso-3-ruta** (Definido; ruta): ia > api > web

- **paso-4-texto** (máx. 50)
  - es (Definido): De noche se resume el día para la familia.
  - en (Definido): At night, the day is summed up for the family.
- **paso-4-ruta** (Definido; ruta): db > res, res > ia

## 6. Medios

### Videos (1 o más)

- **video-1-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-1-pantalla** (Definido): Inicio y Campamento
- **video-1-accion** (Definido): abre las tareas del día y empieza a estudiar
- **video-1-medidas** (Definido): 1280 × 800
- **video-1-archivo** (Definido): inicio.mp4
- **video-1-titulo** (máx. 22)
  - es (Definido): Un día en Taskia
  - en (Definido): A day in Taskia
- **video-1-alternativo**
  - es (Definido): Desde el inicio se abren las tareas del día y se entra a estudiar una de fracciones.
  - en (Definido): From home, the kid opens today’s tasks and starts studying one on fractions.

- **video-2-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-2-pantalla** (Definido): Chat del tutor
- **video-2-accion** (Definido): dos respuestas del niño y dos pistas
- **video-2-medidas** (Definido): 1280 × 800
- **video-2-archivo** (Definido): tutor.mp4
- **video-2-titulo** (máx. 22)
  - es (Definido): Pistas paso a paso
  - en (Definido): Step-by-step hints
- **video-2-alternativo**
  - es (Definido): El niño quiere sumar 1/2 y 1/4, y el tutor le responde con preguntas hasta que lo descubre.
  - en (Definido): The kid wants to add 1/2 and 1/4, and the tutor replies with questions until they work it out.

- **video-3-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-3-pantalla** (Definido): Hablar con el tutor
- **video-3-accion** (Definido): explica un tema en voz alta
- **video-3-medidas** (Definido): 1280 × 800
- **video-3-archivo** (Definido): voz.mp4
- **video-3-titulo** (máx. 22)
  - es (Definido): Estudiar hablando
  - en (Definido): Study by talking
- **video-3-alternativo**
  - es (Definido): El niño toca el círculo y explica la fotosíntesis en voz alta; el tutor lo escucha y le pregunta algo más.
  - en (Definido): The kid taps the circle and explains photosynthesis out loud; the tutor listens and asks for more.

- **video-4-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-4-pantalla** (Definido): Chat del tutor
- **video-4-accion** (Definido): explica lo aprendido y la tarea se cierra
- **video-4-medidas** (Definido): 1280 × 800
- **video-4-archivo** (Definido): cierre.mp4
- **video-4-titulo** (máx. 22)
  - es (Definido): Cuando ya lo entendió
  - en (Definido): Once they get it
- **video-4-alternativo**
  - es (Definido): El niño explica con sus palabras cómo sumar fracciones y la tarea queda lista, con su experiencia ganada.
  - en (Definido): The kid explains how to add fractions in their own words, and the task is done, with experience earned.

- **video-5-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-5-pantalla** (Definido): Mundos
- **video-5-accion** (Definido): entra a un mundo y a un curso
- **video-5-medidas** (Definido): 1280 × 800
- **video-5-archivo** (Definido): mundos.mp4
- **video-5-titulo** (máx. 22)
  - es (Definido): Un mundo de temas
  - en (Definido): A world of topics
- **video-5-alternativo**
  - es (Definido): Un mundo se abre como un sistema solar; al entrar a un planeta aparecen sus temas como lunas.
  - en (Definido): A world opens as a solar system; entering a planet shows its topics as moons.

- **video-6-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-6-pantalla** (Definido): Desafío
- **video-6-accion** (Definido): responde cinco preguntas y ve el resultado
- **video-6-medidas** (Definido): 1280 × 800
- **video-6-archivo** (Definido): desafio.mp4
- **video-6-titulo** (máx. 22)
  - es (Definido): Un desafío
  - en (Definido): A challenge
- **video-6-alternativo**
  - es (Definido): La IA prepara cinco preguntas sobre los planetas, el niño responde y ve su resultado.
  - en (Definido): The AI prepares five questions about the planets; the kid answers and sees the result.

- **video-7-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-7-pantalla** (Definido): Editor de la nave
- **video-7-accion** (Definido): cambia el casco, los colores y el aura
- **video-7-medidas** (Definido): 1280 × 800
- **video-7-archivo** (Definido): nave.mp4
- **video-7-titulo** (máx. 22)
  - es (Definido): La nave del equipo
  - en (Definido): The team’s ship
- **video-7-alternativo**
  - es (Definido): El capitán cambia el casco, los colores y el aura de la nave de su tripulación.
  - en (Definido): The captain changes the hull, colors and aura of the crew’s ship.

- **video-8-plataforma** (Definido; opciones: navegador, celular): navegador
- **video-8-pantalla** (Definido): Panel del guardián
- **video-8-accion** (Definido): pregunta cómo le fue y en qué ayudar
- **video-8-medidas** (Definido): 1280 × 800
- **video-8-archivo** (Definido): familia.mp4
- **video-8-titulo** (máx. 22)
  - es (Definido): Cómo le fue hoy
  - en (Definido): How today went
- **video-8-alternativo**
  - es (Definido): Un adulto pregunta cómo le fue al niño y en qué puede ayudarlo, junto a su avance.
  - en (Definido): An adult asks how the kid did today and how to help, next to their progress.

### Capturas (3 o más)

- **captura-1-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-1-pantalla** (Definido): Chat del tutor
- **captura-1-accion** (Definido): dos pistas
- **captura-1-medidas** (Definido): 1600 × 1000
- **captura-1-archivo** (Definido): captura-tutor.png
- **captura-1-titulo** (máx. 28)
  - es (Definido): Pistas, no respuestas
  - en (Definido): Hints, not answers
- **captura-1-alternativo**
  - es (Definido): El tutor responde con preguntas mientras el niño suma dos fracciones.
  - en (Definido): The tutor replies with questions while the kid adds two fractions.

- **captura-2-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-2-pantalla** (Definido): Chat del tutor
- **captura-2-accion** (Definido): una foto del cuaderno
- **captura-2-medidas** (Definido): 1600 × 1000
- **captura-2-archivo** (Definido): captura-cuaderno.png
- **captura-2-titulo** (máx. 28)
  - es (Definido): La foto del cuaderno
  - en (Definido): A notebook photo
- **captura-2-alternativo**
  - es (Definido): El niño manda la foto de su ejercicio y el tutor le señala dónde mirar otra vez.
  - en (Definido): The kid sends a photo of the exercise and the tutor points out where to look again.

- **captura-3-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-3-pantalla** (Definido): Hablar con el tutor
- **captura-3-accion** (Definido): mientras escucha
- **captura-3-medidas** (Definido): 1600 × 1000
- **captura-3-archivo** (Definido): captura-voz.png
- **captura-3-titulo** (máx. 28)
  - es (Definido): También por voz
  - en (Definido): By voice too
- **captura-3-alternativo**
  - es (Definido): El tutor escucha mientras el niño explica un tema en voz alta.
  - en (Definido): The tutor listens while the kid explains a topic out loud.

- **captura-4-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-4-pantalla** (Definido): Chat del tutor
- **captura-4-accion** (Definido): la tarea se cierra
- **captura-4-medidas** (Definido): 1600 × 1000
- **captura-4-archivo** (Definido): captura-cierre.png
- **captura-4-titulo** (máx. 28)
  - es (Definido): Tarea lista
  - en (Definido): Task done
- **captura-4-alternativo**
  - es (Definido): La tarea se cierra cuando el niño explica lo que aprendió, y gana experiencia.
  - en (Definido): The task closes when the kid explains what they learned, and earns experience.

- **captura-5-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 1
- **captura-5-pantalla** (Definido): Campamento
- **captura-5-accion** (Definido): las tareas del día
- **captura-5-medidas** (Definido): 1600 × 1000
- **captura-5-archivo** (Definido): captura-campamento.png
- **captura-5-titulo** (máx. 28)
  - es (Definido): Las tareas de hoy
  - en (Definido): Today’s tasks
- **captura-5-alternativo**
  - es (Definido): El Campamento reúne las tareas del día: unas con ayuda del tutor y otras sin ella.
  - en (Definido): The Camp gathers today’s tasks: some with the tutor’s help and some without.

- **captura-6-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-6-pantalla** (Definido): Un mundo
- **captura-6-accion** (Definido): sus cursos
- **captura-6-medidas** (Definido): 1600 × 1000
- **captura-6-archivo** (Definido): captura-mundo.png
- **captura-6-titulo** (máx. 28)
  - es (Definido): Los cursos, como planetas
  - en (Definido): Courses as planets
- **captura-6-alternativo**
  - es (Definido): Un mundo con tres cursos que giran alrededor de su sol, cada uno con su avance.
  - en (Definido): A world with three courses orbiting its sun, each with its progress.

- **captura-7-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-7-pantalla** (Definido): Un curso
- **captura-7-accion** (Definido): sus temas
- **captura-7-medidas** (Definido): 1600 × 1000
- **captura-7-archivo** (Definido): captura-temas.png
- **captura-7-titulo** (máx. 28)
  - es (Definido): Los temas, como lunas
  - en (Definido): Topics as moons
- **captura-7-alternativo**
  - es (Definido): Las lunas de un curso se iluminan según cuánto domina el niño cada tema.
  - en (Definido): The moons of a course light up as the kid masters each topic.

- **captura-8-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 2
- **captura-8-pantalla** (Definido): Mundos
- **captura-8-accion** (Definido): los del niño
- **captura-8-medidas** (Definido): 1600 × 1000
- **captura-8-archivo** (Definido): captura-mundos.png
- **captura-8-titulo** (máx. 28)
  - es (Definido): Mundos propios
  - en (Definido): Worlds of their own
- **captura-8-alternativo**
  - es (Definido): Los mundos que el niño creó, con el avance de cada uno.
  - en (Definido): The worlds the kid created, with the progress of each.

- **captura-9-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-9-pantalla** (Definido): Desafío
- **captura-9-accion** (Definido): una pregunta
- **captura-9-medidas** (Definido): 1600 × 1000
- **captura-9-archivo** (Definido): captura-desafio.png
- **captura-9-titulo** (máx. 28)
  - es (Definido): Una pregunta
  - en (Definido): One question
- **captura-9-alternativo**
  - es (Definido): Una pregunta de opción múltiple sobre los planetas, con el avance del desafío.
  - en (Definido): A multiple-choice question about the planets, with the challenge progress.

- **captura-10-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 3
- **captura-10-pantalla** (Definido): Desafío
- **captura-10-accion** (Definido): el resultado
- **captura-10-medidas** (Definido): 1600 × 1000
- **captura-10-archivo** (Definido): captura-resultado.png
- **captura-10-titulo** (máx. 28)
  - es (Definido): El resultado
  - en (Definido): The result
- **captura-10-alternativo**
  - es (Definido): Al terminar, cada pregunta muestra lo que respondió el niño y lo correcto.
  - en (Definido): At the end, each question shows the kid’s answer and the right one.

- **captura-11-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 4
- **captura-11-pantalla** (Definido): Tripulación
- **captura-11-accion** (Definido): la nave y su equipo
- **captura-11-medidas** (Definido): 1600 × 1000
- **captura-11-archivo** (Definido): captura-tripulacion.png
- **captura-11-titulo** (máx. 28)
  - es (Definido): La nave y su equipo
  - en (Definido): The ship and its crew
- **captura-11-alternativo**
  - es (Definido): La nave de una tripulación en la galaxia, con su nivel y sus miembros inventados.
  - en (Definido): A crew’s ship in the galaxy, with its level and its made-up members.

- **captura-12-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 4
- **captura-12-pantalla** (Definido): Editor de la nave
- **captura-12-accion** (Definido): elige un aura
- **captura-12-medidas** (Definido): 1600 × 1000
- **captura-12-archivo** (Definido): captura-nave.png
- **captura-12-titulo** (máx. 28)
  - es (Definido): Una nave a su gusto
  - en (Definido): A ship of their own
- **captura-12-alternativo**
  - es (Definido): El editor de la nave, con las auras que la tripulación desbloqueó.
  - en (Definido): The ship editor, with the auras the crew has unlocked.

- **captura-13-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 4
- **captura-13-pantalla** (Definido): Clasificación
- **captura-13-accion** (Definido): la de la semana
- **captura-13-medidas** (Definido): 1600 × 1000
- **captura-13-archivo** (Definido): captura-clasificacion.png
- **captura-13-titulo** (máx. 28)
  - es (Definido): La clasificación semanal
  - en (Definido): Weekly ranking
- **captura-13-alternativo**
  - es (Definido): Las tripulaciones de la semana, ordenadas por la experiencia que ganaron.
  - en (Definido): This week’s crews, ranked by the experience they earned.

- **captura-14-funcion** (Definido; opciones: 1, 2, 3, 4, 5): 5
- **captura-14-pantalla** (Definido): Panel del guardián
- **captura-14-accion** (Definido): una conversación y el avance
- **captura-14-medidas** (Definido): 1600 × 1000
- **captura-14-archivo** (Definido): captura-familia-ayuda.png
- **captura-14-titulo** (máx. 28)
  - es (Definido): El panel de la familia
  - en (Definido): The family panel
- **captura-14-alternativo**
  - es (Definido): Un adulto conversa sobre el día del niño, junto a su nivel y su tripulación.
  - en (Definido): An adult chats about the kid’s day, next to their level and crew.

## 7. Animaciones propias

- **animacion-cine** (Definido): el robot tutor a un lado y una pila de libros al otro
- **animacion-orilla** (Definido): una clase al aire libre con pizarra y robot tutor; los pingüinos atienden desde sus carpetas
- **animacion-suelo** (Definido): libros y bloques que saltan
- **animacion-lamina** (Definido; solo principal): noche con aurora y una carpa encendida, con pingüinos que duermen al lado

## 8. Pendientes

Nada pendiente.

## 9. Historial del documento

- 2026-12-27: suma el enlace a su código
- 2026-12-25: el resultado cuenta la experiencia del usuario piloto, sin su nombre ni su edad, en lugar de la historia de la pizarra
- 2026-12-25: textos en los dos idiomas, mapa, 8 videos y 14 capturas, comprobados en su código. Se quitan las dos cifras: el costo por mensaje sería mayor y los intentos de la pizarra eran aproximados. Sin enlace: está en pruebas. Medios hechos con su código en una base temporal, un explorador inventado y respuestas del tutor de ejemplo
- 2026-12-25: videos y capturas sin tope, cada uno con su título
- 2026-12-25: se suman las capas de la arquitectura, con lo que ya decía el mapa
- 2026-12-24: se crea el documento con lo decidido y con los textos del prototipo como referencia
