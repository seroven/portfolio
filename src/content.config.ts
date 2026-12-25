import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { textsSchema } from './projects/schema';

export const collections = {
  /** Textos de cada proyecto. Su id es `<proyecto>/<idioma>`. */
  texts: defineCollection({
    loader: glob({
      base: './src/content/projects',
      pattern: '*/{es,en}.md',
      generateId: ({ entry }) => entry.replace(/\.md$/, ''),
    }),
    schema: textsSchema,
  }),
};
