/*
 * Una imagen quieta de cada escena, para quien no tiene WebGL. Las hace
 * `npm run stills` con el mismo motor. Van como variables: el navegador no
 * descarga ninguna hasta que `base.css` las usa.
 */
const FILES = import.meta.glob<string>('./stills/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const stillImage = (name: string) =>
  ['wide', 'tall']
    .flatMap((shape) => {
      const url = FILES[`./stills/${name}-${shape}.webp`];
      return url ? [`--still-${shape}: url(${url})`] : [];
    })
    .join('; ');
