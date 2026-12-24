import type { Idioma } from './idiomas';

const raiz = document.documentElement;
const actual = (): Idioma => (raiz.lang === 'en' ? 'en' : 'es');

/** Pone en el idioma actual el título de la pestaña y los atributos. */
function traducirAtributos() {
  const idioma = actual();
  for (const elemento of document.querySelectorAll<HTMLElement>(
    '[data-traducir]',
  )) {
    const { traducir, es = '', en = '' } = elemento.dataset;
    const texto = idioma === 'en' ? en : es;
    if (traducir === 'texto') elemento.textContent = texto;
    else elemento.setAttribute(traducir!, texto);
  }
}

/** El primer bloque de texto que se ve entero por arriba. */
const loQueSeLee = () =>
  [...document.querySelectorAll('main [data-idioma]')]
    // Lo fijo a la pantalla no se mueve aunque cambie el alto de la página.
    .filter((texto) => !texto.closest('[data-fijo]'))
    .map((texto) => texto.parentElement!)
    .find((bloque) => {
      const { top, height } = bloque.getBoundingClientRect();
      return height > 0 && top > -1 && top < innerHeight;
    });

function cambiarIdioma() {
  const idioma = actual() === 'es' ? 'en' : 'es';
  // Los textos no miden lo mismo en cada idioma: lo que se está leyendo se
  // queda en su sitio aunque cambie el alto de lo que tiene encima.
  const bloque = scrollY > 0 ? loQueSeLee() : undefined;
  const antes = bloque?.getBoundingClientRect().top ?? 0;

  raiz.lang = idioma;
  traducirAtributos();

  if (bloque) {
    const top = scrollY + bloque.getBoundingClientRect().top - antes;
    scrollTo({ top, behavior: 'instant' });
  }
  try {
    localStorage.setItem('idioma', idioma);
  } catch {
    // Almacenamiento bloqueado: el cambio vale hasta que se recargue.
  }
}

/** Un solo aviso para todas las páginas: sirve aunque se navegue sin recargar. */
export function iniciarIdioma() {
  traducirAtributos();
  document.addEventListener('astro:after-swap', traducirAtributos);
  document.addEventListener('click', ({ target }) => {
    if (target instanceof Element && target.closest('[data-cambiar-idioma]')) {
      cambiarIdioma();
    }
  });
}
