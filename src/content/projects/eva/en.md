---
# No editar: sale de docs/proyectos/eva.md.
# Se escribe con: npm run projects -- --update
provenance: "Grupo Flesan"
role: "Lead developer"
phrase: "Help desk that measures how long each area takes to resolve."
problem: "The previous tool was expensive, slow and hard to adapt. Every area had to bend to it."
outcome: "EVA replaced that tool and keeps its history. Each area sees whether it meets its deadlines."
decisions:
  - title: "Count only working hours"
    text: "The clock runs Monday to Friday, 9 to 6, and stops when a ticket is on hold."
  - title: "Each area, only its own time"
    text: "If a ticket changes area, each one adds up only its own hours."
  - title: "Calculate the time, not store it"
    text: "Every event is saved with its time. If a limit changes, reports are recalculated."
features:
  - title: "Every request in plain sight"
    text: "Conversation, files and status in one place, and a board with every ticket."
  - title: "Rules and deadlines, no code"
    text: "Admins adjust deadlines and rules from the screen."
  - title: "On-time performance"
    text: "Which areas deliver on time and how it changes each month."
stats:
  - figure: "~1,000"
    text: "tickets per month"
  - figure: "~200"
    text: "people per month"
islands:
  "web":
    name: "Portal"
    technology: "React · TypeScript"
    feature: "Create and handle tickets, and see reports."
  "ext":
    name: "Other systems"
    technology: "Integration API"
    feature: "Create and track tickets without the portal."
  "api":
    name: "EVA API"
    technology: "FastAPI"
    feature: "Applies the rules and calculates deadlines."
  "per":
    name: "Scheduled rules"
    technology: "Python"
    feature: "Regularly look for delayed tickets."
  "cor":
    name: "Alerts"
    technology: "Email"
    feature: "Lets people know when a ticket changes."
  "db":
    name: "Database"
    technology: "PostgreSQL"
    feature: "Stores tickets, messages and history."
steps:
  - "A request arrives from the portal or a system."
  - "The API saves it and sends the alert."
  - "Scheduled rules look for what is delayed."
  - "The portal shows who meets their deadline."
videos:
  - title: "Report"
    altText: "A deadline report changes as the month, week and year are selected."
  - title: "Create ticket"
    altText: "A request for materials is filled in and appears in the list with its code."
  - title: "Handle"
    altText: "Someone in Purchasing takes the ticket, replies and marks it as resolved."
  - title: "Close"
    altText: "The requester accepts the solution and rates the service with stars."
screenshots:
  - title: "Ticket details"
    altText: "A ticket with its conversation, its files and the request details beside them."
  - title: "Board by status"
    altText: "Board with five columns: open, in progress, on hold, resolved and closed."
  - title: "Automatic rules"
    altText: "Four rules stating when they run, on what condition and what they do."
  - title: "Deadlines by priority"
    altText: "Table with the response and resolution time for each priority."
  - title: "Year overview"
    altText: "Report with five indicators, on-time performance over time and volume by service."
  - title: "Comparison by area"
    altText: "Table of areas and their on-time ranking against the target."
---
