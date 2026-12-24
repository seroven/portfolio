---
# No editar: sale de docs/proyectos/erp.md.
# Se escribe con: npm run proyectos -- --actualizar
procedencia: "Grupo Flesan"
rol: "Arquitectura y CI/CD"
frase: "Varias aplicaciones en una misma base, preparada para desarrollar con agentes de código."
problema: "Cada proyecto complejo tardaba meses, y publicar una aplicación podía afectar a las demás."
resultado: "El equipo entrega en semanas, también al migrar sistemas escritos en otros lenguajes."
decisiones:
  - titulo: "Darle reglas a la IA"
    texto: "Un harness de reglas, documentación y contexto para que los agentes respeten la arquitectura."
  - titulo: "Publicar por separado"
    texto: "Cada aplicación se despliega de forma independiente con GitHub Actions."
  - titulo: "Una misma base"
    texto: "Plantillas y estándares comunes para que todo el equipo parta del mismo lugar."
funciones:
  - titulo: "Una entrada para todo"
    texto: "Las aplicaciones del ERP se abren desde un mismo inicio."
    alternativo:
  - titulo: "Solicitud de fondos"
    texto: "Aprobaciones que tomaban de 4 a 5 días, ahora en menos de uno."
    alternativo:
  - titulo: "Préstamos entre empresas"
    texto: "El ciclo completo del préstamo, con tipo de cambio automático en UF."
    alternativo:
numeros:
  - cifra: "3–4 semanas"
    texto: "en proyectos complejos que tomaban de 3 a 4 meses"
  - cifra: "1–3 semanas"
    texto: "para migrar un sistema legado"
islas:
  "reg":
    nombre: "Reglas y contexto"
    tecnologia: "Harness propio"
    funcion: "Lo que el agente debe respetar: arquitectura, estilo y límites."
  "ag":
    nombre: "Agente de código"
    tecnologia: "Cursor"
    funcion: "Escribe el cambio siguiendo las reglas del ERP."
  "ci":
    nombre: "CI/CD"
    tecnologia: "GitHub Actions"
    funcion: "Revisa, compila y publica solo la aplicación que cambió."
  "ini":
    nombre: "Inicio del ERP"
    tecnologia: "TypeScript"
    funcion: "La entrada común a todas las aplicaciones."
  "fon":
    nombre: "Solicitud de fondos"
    tecnologia: "TypeScript"
    funcion: "Aprobaciones en menos de un día."
  "pre":
    nombre: "Préstamos"
    tecnologia: "TypeScript"
    funcion: "Ciclo completo del préstamo, con tipo de cambio en UF."
pasos:
  - "El agente parte de las reglas del ERP."
  - "El cambio se revisa y pasa a GitHub Actions."
  - "Se publica solo la aplicación que cambió."
  - "Las demás siguen funcionando igual."
videos:
  - null
---
