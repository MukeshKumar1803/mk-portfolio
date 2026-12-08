import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Public http(s) URL. Rejects `javascript:`, `data:`, `file:`, etc. so a value
 * can never be rendered into an `<a href>` or `<img src>` with an unsafe scheme.
 */
const httpUrl = z
  .string()
  .url()
  .refine(
    (value) => {
      try {
        const protocol = new URL(value).protocol;
        return protocol === 'http:' || protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'URL must use the http or https scheme' },
  );

/** Local `/path`, relative `./path`, or http(s) URL for media assets. */
const mediaSrc = z
  .string()
  .min(1)
  .refine(
    (value) =>
      value.startsWith('/') ||
      value.startsWith('./') ||
      value.startsWith('http://') ||
      value.startsWith('https://'),
    { message: 'media source must be a rooted path, ./ path, or http(s) URL' },
  );

const demoNote = { note: z.string().optional() };

/**
 * `demo` is a discriminated union keyed on `mode`. Variants that claim media
 * must actually carry it. `iframe` requires `src`, but templates for this
 * project render no iframes; the variant exists for schema completeness.
 */
const demoSchema = z
  .discriminatedUnion('mode', [
    z.object({ mode: z.literal('link-only'), ...demoNote }),
    z.object({ mode: z.literal('screenshots'), ...demoNote }),
    z.object({
      mode: z.literal('iframe'),
      src: httpUrl,
      title: z.string().optional(),
      ...demoNote,
    }),
    z.object({
      mode: z.literal('video'),
      video: mediaSrc,
      webm: mediaSrc.optional(),
      poster: mediaSrc.optional(),
      captions: mediaSrc.optional(),
      ...demoNote,
    }),
  ])
  .optional();

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      tagline: z.string().min(1).max(140),
      summary: z.string().min(1).max(320),
      role: z.string().min(1),
      timeframe: z.string().min(1),
      status: z.enum(['live', 'in-progress', 'archived', 'completed']),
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
          live: httpUrl.optional(),
          source: httpUrl.optional(),
          sourceLabel: z.string().optional(),
          secondarySource: httpUrl.optional(),
          secondaryLabel: z.string().optional(),
        })
        .default({})
        .refine(
          (links) => !links.secondaryLabel || Boolean(links.secondarySource),
          { message: 'secondaryLabel requires secondarySource' },
        ),

      cover: image().optional(),
      /** Accessible alt text for `cover`; required in practice when cover is set. */
      coverAlt: z.string().min(1).optional(),
      gallery: z
        .array(
          z.object({
            image: image(),
            alt: z.string().min(1),
            caption: z.string().optional(),
          }),
        )
        .default([]),

      demo: demoSchema,

      seo: z
        .object({
          title: z.string().min(1).max(120),
          description: z.string().min(1).max(320),
          image: z.string().optional(),
        })
        .optional(),

      problem: z.string().min(1),
      highlights: z.array(z.string().min(1)).min(1).max(6),
    }),
});

export const collections = { projects };
