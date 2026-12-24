/**
 * Muestra cada elemento con `data-aparece` la primera vez que se llega a él.
 * El aspecto está en `base.css`; ningún componente lo hace por su cuenta.
 */
export function iniciarAparicion() {
  const observador = new IntersectionObserver(
    (entradas) => {
      for (const { target, isIntersecting } of entradas) {
        if (!isIntersecting) continue;
        target.toggleAttribute('data-visible', true);
        observador.unobserve(target);
      }
    },
    // Hacia arriba no hay límite: lo que se saltó de golpe también se muestra.
    { rootMargin: '1000000px 0px -8% 0px' },
  );

  document.addEventListener('astro:page-load', () => {
    observador.disconnect();
    for (const e of document.querySelectorAll(
      '[data-aparece]:not([data-visible])',
    )) {
      observador.observe(e);
    }
  });
}
