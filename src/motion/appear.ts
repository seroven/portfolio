/**
 * Muestra cada elemento con `data-appear` la primera vez que se llega a él.
 * El aspecto está en `base.css`; ningún componente lo hace por su cuenta.
 */
export function initAppear() {
  const observer = new IntersectionObserver(
    (entrances) => {
      for (const { target, isIntersecting } of entrances) {
        if (!isIntersecting) continue;
        target.toggleAttribute('data-visible', true);
        observer.unobserve(target);
      }
    },
    // Hacia arriba no hay límite: lo que se saltó de golpe también se muestra.
    { rootMargin: '1000000px 0px -8% 0px' },
  );

  document.addEventListener('astro:page-load', () => {
    observer.disconnect();
    for (const e of document.querySelectorAll(
      '[data-appear]:not([data-visible])',
    )) {
      observer.observe(e);
    }
  });
}
