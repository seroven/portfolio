# Estado

Este documento se reemplaza, no se acumula. Lo que ya pasó está en [historial.md](historial.md).

**Actualizado:** 2026-12-24

## Dónde estamos

Fase 1, la base. El repositorio compila y tiene pruebas, documentación, elección de idioma al cargar y navegación sin recargar. La portada es provisional: solo muestra el nombre y una frase.

## Qué sigue

1. Base: templates del documento de proyecto y de las pautas
2. Base: documentos iniciales de los 7 proyectos
3. Motor 3D, estilos, modelo de contenido e idiomas

## Pendiente de otras tareas

- El botón de idioma se hace con la barra. Hasta entonces, el visitante no puede cambiarlo a mano.
- Probar `/lab` en un Android real y, si se consigue, en un iPhone. El WebKit de Playwright en Windows no reproduce video, así que esa parte no está comprobada en Safari.
- El borde de hielo entre la landing y la ficha no se probó: se hace en "Navegación: transiciones según el contexto".
- Borrar `/lab`, `src/lab` y `public/lab` cuando las páginas reales tengan estas pruebas. No debe llegar a producción.

## Bloqueado

Nada por ahora.
