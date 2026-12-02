import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const seo = z.object({ title: z.string().max(65), description: z.string().max(165), noindex: z.boolean().optional() });
const faq = z.array(z.object({ q: z.string(), a: z.string() })).default([]);

const leistungen = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/leistungen' }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    icon: z.string(),
    eyebrow: z.string(),
    h1: z.string(),
    audience: z.string(),
    short: z.string(),
    answer: z.string(),
    bullets: z.array(z.string()),
    groups: z.array(z.object({ title: z.string(), items: z.array(z.string()) })),
    notIncluded: z.array(z.string()).default([]),
    who: z.string().default(''),
    faq,
    related: z.array(z.string()).default([]),
    seo,
  }),
});

const orte = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/orte' }),
  schema: z.object({
    name: z.string(),
    plz: z.string(),
    bezirk: z.number(),
    h1: z.string(),
    answer: z.string(),
    local: z.array(z.object({ title: z.string(), text: z.string() })),
    nearby: z.array(z.string()).default([]),
    faq,
    seo,
  }),
});

const ratgeber = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/ratgeber' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    answer: z.string(),
    readingTime: z.string(),
    sources: z.array(z.object({ name: z.string(), url: z.string().url().optional() })).default([]),
    faq,
    seo,
  }),
});

export const collections = { leistungen, orte, ratgeber };
