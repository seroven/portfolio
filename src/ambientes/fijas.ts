/*
 * Una imagen quieta de cada escena, para quien no tiene WebGL. Las hace
 * `npm run fijas` con el mismo motor. Van como variables: el navegador no
 * descarga ninguna hasta que `base.css` las usa.
 */
const ARCHIVOS = import.meta.glob<string>('./fijas/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const fija = (nombre: string) =>
  ['ancha', 'alta']
    .flatMap((forma) => {
      const url = ARCHIVOS[`./fijas/${nombre}-${forma}.webp`];
      return url ? [`--fija-${forma}: url(${url})`] : [];
    })
    .join('; ');
