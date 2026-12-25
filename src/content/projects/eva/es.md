---
# No editar: sale de docs/proyectos/eva.md.
# Se escribe con: npm run projects -- --update
provenance: "Grupo Flesan"
role: "Desarrollador principal"
phrase: "Mesa de ayuda que mide cuánto tarda cada área en resolver."
problem: "La herramienta anterior era costosa, lenta y casi no se podía adaptar. Cada área tenía que acomodarse a ella."
outcome: "EVA reemplazó esa herramienta y conserva su historial. Cada área ve si cumple sus plazos."
decisions:
  - title: "Medir solo las horas hábiles"
    text: "El plazo corre de lunes a viernes, de 9 a 6, y se detiene en las pausas."
  - title: "A cada área, solo su tiempo"
    text: "Si un ticket cambia de área, cada una suma solo sus horas."
  - title: "Calcular el plazo, no guardarlo"
    text: "Se guarda cada evento con su hora. Si cambia un límite, los reportes se recalculan."
features:
  - title: "Cada pedido, a la vista"
    text: "Conversación, archivos y estado en un lugar, y un tablero con todos."
  - title: "Reglas y plazos sin programar"
    text: "El administrador ajusta plazos y reglas desde la pantalla."
  - title: "Cumplimiento de plazos"
    text: "Qué áreas llegan a tiempo y cómo cambia mes a mes."
stats:
  - figure: "~1.000"
    text: "tickets al mes"
  - figure: "~200"
    text: "personas al mes"
islands:
  "web":
    name: "Portal"
    technology: "React · TypeScript"
    feature: "Crear y atender tickets, y ver reportes."
  "ext":
    name: "Otros sistemas"
    technology: "API de integración"
    feature: "Crean y siguen tickets sin abrir el portal."
  "api":
    name: "API de EVA"
    technology: "FastAPI"
    feature: "Aplica las reglas y calcula los plazos."
  "per":
    name: "Reglas periódicas"
    technology: "Python"
    feature: "Revisan cada cierto tiempo los tickets demorados."
  "cor":
    name: "Avisos"
    technology: "Correo"
    feature: "Avisa cuando un ticket cambia."
  "db":
    name: "Base de datos"
    technology: "PostgreSQL"
    feature: "Guarda tickets, mensajes e historial."
steps:
  - "La solicitud llega del portal u otro sistema."
  - "La API la guarda y envía el aviso."
  - "Las reglas periódicas revisan lo demorado."
  - "El portal muestra quién cumple su plazo."
videos:
  - title: "Reporte"
    altText: "Un reporte de plazos cambia al elegir el mes, la semana y el año."
  - title: "Crear ticket"
    altText: "Se llena un pedido de materiales y aparece en la lista con su código."
  - title: "Atender"
    altText: "Alguien de Compras toma el ticket, responde y lo marca como resuelto."
  - title: "Cerrar"
    altText: "Quien pidió acepta la solución y califica la atención con estrellas."
screenshots:
  - title: "Detalle del ticket"
    altText: "Un ticket con su conversación, sus archivos y los datos del pedido al lado."
  - title: "Tablero por estado"
    altText: "Tablero con cinco columnas: abierto, en proceso, en espera, resuelto y cerrado."
  - title: "Reglas automáticas"
    altText: "Cuatro reglas que dicen cuándo actúan, con qué condición y qué hacen."
  - title: "Plazos por prioridad"
    altText: "Tabla con el tiempo de respuesta y de resolución para cada prioridad."
  - title: "Resumen del año"
    altText: "Reporte con cinco indicadores, la evolución del cumplimiento y el volumen por servicio."
  - title: "Comparación por área"
    altText: "Tabla de áreas y ranking de cumplimiento frente a la meta."
---
