---
# No editar: sale de docs/proyectos/profy.md.
# Se escribe con: npm run projects -- --update
provenance: "Personal"
role: "Idea, diseño y desarrollo"
phrase: "Proformas armadas en el celular y entregadas en un PDF presentable."
problem: "Mi padre mostraba sus cotizaciones en el bloc de notas. Necesitaba una forma sencilla de armarlas y algo presentable para sus clientes."
outcome: "Mi padre la usa actualmente: arma sus proformas en el celular y las entrega en PDF. Ya no tiene que mostrarlas en el bloc de notas."
decisions:
  - title: "Un documento por bloques"
    text: "Tablas, textos, contacto y medios de pago se agregan y ordenan según cada trabajo."
  - title: "Todo en el celular"
    text: "Funciona sin internet y sin servidor: los datos se guardan en el propio teléfono."
  - title: "La app enseña a usarla"
    text: "Una guía propia acompaña la primera proforma y resalta qué tocar en cada paso."
features:
  - title: "Armar la proforma"
    text: "Se agregan trabajos con cantidad y precio, y la app suma y descuenta sola."
  - title: "Reutilizar plantillas"
    text: "Los trabajos que se repiten empiezan con el documento ya armado."
  - title: "Entregar el PDF"
    text: "Sale con logo, tabla, condiciones y medios de pago, listo para compartir."
stats: []
islands:
  "app":
    name: "App"
    technology: "Flutter"
    feature: "La lista de proformas, las plantillas y los ajustes."
  "edi":
    name: "Editor"
    technology: "Riverpod"
    feature: "Arma el documento por bloques y guarda cada cambio."
  "cal":
    name: "Cálculo"
    technology: "Dart"
    feature: "Suma por sección y por tabla, y aplica los descuentos."
  "db":
    name: "Base local"
    technology: "SQLite · Drift"
    feature: "Todo queda guardado en el teléfono, sin servidor."
  "doc":
    name: "Proforma en PDF"
    technology: "Dart"
    feature: "Reúne tabla, condiciones, contacto y medios de pago."
steps:
  - "Eliges una plantilla o empiezas en blanco."
  - "Agregas trabajos y la app calcula el total."
  - "Cada cambio se guarda en el teléfono."
  - "La proforma sale en PDF, lista para el cliente."
videos:
  - title: "Agregar un trabajo"
    altText: "Se agrega la pintura de un techo con su cantidad y precio, y el subtotal se actualiza solo."
  - title: "De la app al PDF"
    altText: "Una proforma terminada se exporta y aparece el PDF con logo, tabla, condiciones y medios de pago."
  - title: "Con una plantilla"
    altText: "Se elige una plantilla de pintura, se escribe el cliente y el documento ya viene con sus trabajos y totales."
  - title: "La primera proforma"
    altText: "La guía da la bienvenida y resalta dónde tocar para crear la primera proforma."
screenshots:
  - title: "Un trabajo"
    altText: "Hoja para llenar un trabajo, con cantidad, unidad, precio y el total en vivo."
  - title: "La tabla de trabajos"
    altText: "Editor con una tabla de pintura y acabados dividida por ambientes, cada uno con su suma."
  - title: "Total y descuento"
    altText: "El total de la tabla, un descuento por pronto pago y el monto final a pagar."
  - title: "Tipos de bloque"
    altText: "El documento con su contacto y medios de pago, y la lista para sumarle una tabla o un texto."
  - title: "La guía paso a paso"
    altText: "La guía oscurece la pantalla y resalta la opción que toca elegir."
  - title: "Las plantillas"
    altText: "Tres plantillas guardadas: pintura interior, drywall por ambiente, y condiciones y pagos."
  - title: "Con qué empezar"
    altText: "Al crear una proforma se elige empezar en blanco o con una plantilla."
  - title: "La proforma en PDF"
    altText: "El PDF de una proforma, con logo, cliente, tabla, condiciones, contacto y medios de pago."
  - title: "Lista para exportar"
    altText: "Una proforma terminada, con los botones para exportar el PDF o volver a editarla."
  - title: "Todas las proformas"
    altText: "Lista de proformas de clientes inventados, en borrador o terminadas."
---
