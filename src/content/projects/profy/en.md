---
# No editar: sale de docs/proyectos/profy.md.
# Se escribe con: npm run projects -- --update
provenance: "Personal"
role: "Idea, design and development"
phrase: "Quotes built on the phone and delivered as a polished PDF."
problem: "My father used to show his quotes in a notes app. He needed a simple way to build them and something presentable for his clients."
outcome: "My father uses it today. He builds his quotes on his phone and delivers them as PDFs. He no longer has to show them in a notes app."
decisions:
  - title: "A document made of blocks"
    text: "Tables, texts, contact and payment details are added and arranged to fit each job."
  - title: "Everything on the phone"
    text: "No internet, no server: the data stays on the phone."
  - title: "The app teaches itself"
    text: "A built-in guide walks through the first quote and highlights what to tap at each step."
features:
  - title: "Build the quote"
    text: "Add jobs with quantity and price, and the app handles totals and discounts."
  - title: "Reuse templates"
    text: "Recurring jobs start from a document that is already built."
  - title: "Deliver the PDF"
    text: "It comes with logo, table, terms and payment details, ready to share."
stats: []
islands:
  "app":
    name: "App"
    technology: "Flutter"
    feature: "The list of quotes, the templates and the settings."
  "edi":
    name: "Editor"
    technology: "Riverpod"
    feature: "Builds the document in blocks and saves every change."
  "cal":
    name: "Totals"
    technology: "Dart"
    feature: "Adds up each section and table, and applies discounts."
  "db":
    name: "Local database"
    technology: "SQLite · Drift"
    feature: "Everything is stored on the phone."
  "doc":
    name: "PDF quote"
    technology: "Dart"
    feature: "Table, terms, contact and payment details together."
steps:
  - "You pick a template or start from scratch."
  - "You add jobs and the app works out the total."
  - "Every change is saved on the phone."
  - "The quote comes out as a PDF for the client."
videos:
  - title: "Add a job"
    altText: "A ceiling paint job is added with its quantity and price, and the subtotal updates by itself."
  - title: "From app to PDF"
    altText: "A finished quote is exported and the PDF appears with logo, table, terms and payment details."
  - title: "From a template"
    altText: "A painting template is chosen, the client is typed in, and the document already has its jobs and totals."
  - title: "The first quote"
    altText: "The guide says hello and highlights where to tap to create the first quote."
screenshots:
  - title: "A job"
    altText: "Sheet for a job, with quantity, unit, price and a live total."
  - title: "The jobs table"
    altText: "Editor with a painting table split by area, each one with its own sum."
  - title: "Total and discount"
    altText: "The table total, an early payment discount and the final amount due."
  - title: "Block types"
    altText: "The document with its contact and payment details, and the list to add a table or a text."
  - title: "The step-by-step guide"
    altText: "The guide dims the screen and highlights the option to choose."
  - title: "The templates"
    altText: "Three saved templates: interior painting, drywall by area, and terms and payments."
  - title: "Where to start"
    altText: "A new quote can start blank or from a template."
  - title: "The PDF quote"
    altText: "The PDF of a quote, with logo, client, table, terms, contact and payment details."
  - title: "Ready to export"
    altText: "A finished quote, with buttons to export the PDF or edit it again."
  - title: "All the quotes"
    altText: "List of quotes for made-up clients, either drafts or finished."
---
