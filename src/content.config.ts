import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      tagline: z.string().min(1).max(140),
      summary: z.string().min(1).max(320),
      role: z.string().min(1),
      timeframe: z.string().min(1),
      status: z.enum(['live', 'in-progress', 'archived']),
      featured: z.boolean().default(false),
      order: z.number().int().nonnegative().default(99),
      draft: z.boolean().default(false),

      stack: z.array(z.string().min(1)).min(1),

      metrics: z
        .array(
          z.object({
            value: z.string().min(1),
            label: z.string().min(1),
          }),
        )
        .max(4)
        .default([]),

      links: z
        .object({
          live: z.string().url().optional(),
          source: z.string().url().optional(),
          secondarySource: z.string().url().optional(),
          secondaryLabel: z.string().optional(),
        })
        .default({}),

      cover: image().optional(),
      gallery: z
        .array(
          z.object({
            image: image(),
            alt: z.string().min(1),
            caption: z.string().optional(),
          }),
        )
        .default([]),

      demo: z
        .object({
          mode: z
            .enum(['video', 'screenshots', 'iframe', 'link-only'])
            .default('screenshots'),
          video: z.string().optional(),
          webm: z.string().optional(),
          poster: z.string().optional(),
          captions: z.string().optional(),
          note: z.string().optional(),
        })
        .optional(),

      seo: z
        .object({
          title: z.string().min(1),
          description: z.string().min(1),
        })
        .optional(),

      problem: z.string().min(1),
      highlights: z.array(z.string().min(1)).min(1).max(6),
    }),
});

export const collections = { projects };
