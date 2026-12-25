import type { Language } from './languages';

const root = document.documentElement;
const current = (): Language => (root.lang === 'en' ? 'en' : 'es');

/** Pone en el idioma actual el título de la pestaña y los atributos. */
function translateAttributes() {
  const language = current();
  for (const item of document.querySelectorAll<HTMLElement>(
    '[data-translate]',
  )) {
    const { translate, es = '', en = '' } = item.dataset;
    const text = language === 'en' ? en : es;
    if (translate === 'text') item.textContent = text;
    else item.setAttribute(translate!, text);
  }
}

/** El primer bloque de texto que se ve entero por arriba. */
const readableText = () =>
  [...document.querySelectorAll('main [data-language]')]
    // Lo fijo a la pantalla no se mueve aunque cambie el alto de la página.
    .filter((text) => !text.closest('[data-fixed]'))
    .map((text) => text.parentElement!)
    .find((block) => {
      const { top, height } = block.getBoundingClientRect();
      return height > 0 && top > -1 && top < innerHeight;
    });

function changeLanguage() {
  const language = current() === 'es' ? 'en' : 'es';
  // Los textos no miden lo mismo en cada idioma: lo que se está leyendo se
  // queda en su sitio aunque cambie el alto de lo que tiene encima.
  const block = scrollY > 0 ? readableText() : undefined;
  const before = block?.getBoundingClientRect().top ?? 0;

  root.lang = language;
  translateAttributes();

  if (block) {
    const top = scrollY + block.getBoundingClientRect().top - before;
    scrollTo({ top, behavior: 'instant' });
  }
  try {
    localStorage.setItem('language', language);
  } catch {
    // Almacenamiento bloqueado: el cambio vale hasta que se recargue.
  }
}

/** Un solo aviso para todas las páginas: sirve aunque se navegue sin recargar. */
export function initLanguage() {
  translateAttributes();
  document.addEventListener('astro:after-swap', translateAttributes);
  document.addEventListener('click', ({ target }) => {
    if (target instanceof Element && target.closest('[data-change-language]')) {
      changeLanguage();
    }
  });
}
