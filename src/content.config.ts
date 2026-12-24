import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { esquemaTextos } from './proyectos/esquema';

export const collections = {
  /** Textos de cada proyecto. Su id es `<proyecto>/<idioma>`. */
  textos: defineCollection({
    loader: glob({
      base: './src/content/proyectos',
      pattern: '*/{es,en}.md',
      generateId: ({ entry }) => entry.replace(/\.md$/, ''),
    }),
    schema: esquemaTextos,
  }),
};
