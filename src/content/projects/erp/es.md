---
# No editar: sale de docs/proyectos/erp.md.
# Se escribe con: npm run projects -- --update
provenance: "Grupo Flesan"
role: "Arquitectura y CI/CD"
phrase: "Varias aplicaciones en una misma base, preparada para desarrollar con agentes de código."
problem: "Cada proyecto complejo tardaba meses, y publicar una aplicación podía afectar a las demás."
outcome: "El equipo entrega en semanas, también al migrar sistemas escritos en otros lenguajes."
decisions:
  - title: "Darle reglas a la IA"
    text: "Un harness de reglas, documentación y contexto para que los agentes respeten la arquitectura."
  - title: "Publicar por separado"
    text: "Cada aplicación se despliega de forma independiente con GitHub Actions."
  - title: "Una misma base"
    text: "Plantillas y estándares comunes para que todo el equipo parta del mismo lugar."
features:
  - title: "Una entrada para todo"
    text: "Las aplicaciones del ERP se abren desde un mismo inicio."
  - title: "Solicitud de fondos"
    text: "Aprobaciones que tomaban de 4 a 5 días, ahora en menos de uno."
  - title: "Préstamos entre empresas"
    text: "El ciclo completo del préstamo, con tipo de cambio automático en UF."
stats:
  - figure: "3–4 semanas"
    text: "en proyectos complejos que tomaban de 3 a 4 meses"
  - figure: "1–3 semanas"
    text: "para migrar un sistema legado"
islands:
  "reg":
    name: "Reglas y contexto"
    technology: "Harness propio"
    feature: "Lo que el agente debe respetar: arquitectura, estilo y límites."
  "ag":
    name: "Agente de código"
    technology: "Cursor"
    feature: "Escribe el cambio siguiendo las reglas del ERP."
  "ci":
    name: "CI/CD"
    technology: "GitHub Actions"
    feature: "Revisa, compila y publica solo la aplicación que cambió."
  "ini":
    name: "Inicio del ERP"
    technology: "TypeScript"
    feature: "La entrada común a todas las aplicaciones."
  "fon":
    name: "Solicitud de fondos"
    technology: "TypeScript"
    feature: "Aprobaciones en menos de un día."
  "pre":
    name: "Préstamos"
    technology: "TypeScript"
    feature: "Ciclo completo del préstamo, con tipo de cambio en UF."
steps:
  - "El agente parte de las reglas del ERP."
  - "El cambio se revisa y pasa a GitHub Actions."
  - "Se publica solo la aplicación que cambió."
  - "Las demás siguen funcionando igual."
videos:
  - title:
    altText:
screenshots:
  - title: "Inicio del ERP"
    altText:
  - title: "Solicitud de fondos"
    altText:
  - title: "Préstamos"
    altText:
---
