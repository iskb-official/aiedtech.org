import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const yamlString = z
  .union([z.string(), z.number(), z.date()])
  .nullish()
  .transform((v) => {
    if (v === null || v === undefined) return '';
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    return String(v);
  });

const yamlPath = yamlString.transform((v) => v.replace(/^\/+/, ''));

const yamlStringArray = z
  .union([z.array(z.union([z.string(), z.number()])), z.string(), z.number()])
  .nullish()
  .transform((v) => {
    if (Array.isArray(v)) return v.map((item) => String(item).trim()).filter(Boolean);
    if (v !== null && v !== undefined && String(v).trim()) return [String(v).trim()];
    return [];
  });

const yamlBool = z
  .boolean()
  .nullish()
  .transform((v) => Boolean(v));

const yamlOrder = z.coerce
  .number()
  .nullish()
  .transform((v) => (v === null || v === undefined || Number.isNaN(v) ? 100 : v));

const publications = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/publications' }),
  schema: z.object({
    id: z.string(),
    slug: yamlString,
    routeSection: z
      .enum(['papers', 'news', 'external'])
      .nullish()
      .transform((v) => v ?? 'papers'),
    order: yamlOrder,
    category: z.enum(['journal', 'conference', 'review', 'preprint', 'software']),
    statusLabel: yamlString,
    badgeClass: z
      .string()
      .nullish()
      .transform((v) => v || 'tag-green'),
    year: yamlString,
    date: yamlString,
    featuredHero: yamlBool,
    featuredShowcase: yamlBool,
    feedCategory: yamlString,
    title: yamlString,
    authors: yamlStringArray,
    authorKeys: yamlStringArray,
    venue: yamlString,
    doi: yamlString,
    publisherUrl: yamlString,
    pdf: yamlPath,
    supplementPdf: yamlPath,
    codeUrl: yamlString,
    image: yamlPath,
    venueTag: yamlString,
    summary: yamlString,
    keywords: yamlStringArray,
    apa: yamlString,
    bibtex: yamlString,
    journalMetricsHtml: yamlString,
    citationMeta: z
      .object({
        journalTitle: yamlString.optional(),
        conferenceTitle: yamlString.optional(),
        volume: yamlString.optional(),
        issue: yamlString.optional(),
        firstpage: yamlString.optional(),
        publicationDate: yamlString.optional(),
        publisher: yamlString.optional(),
        issn: yamlString.optional(),
        authorFull: yamlStringArray.optional(),
      })
      .nullish(),
  }),
});

const team = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/team' }),
  schema: z.object({
    id: z.string(),
    name: yamlString,
    altName: yamlString,
    tier: z
      .enum(['core', 'collaborator'])
      .nullish()
      .transform((v) => v ?? 'core'),
    order: yamlOrder,
    role: yamlString,
    institution: yamlString,
    program: yamlString,
    location: yamlString,
    email: yamlString,
    orcid: yamlString,
    scholar: yamlString,
    github: yamlString,
    linkedin: yamlString,
    badges: yamlStringArray,
    photo: yamlPath,
    monogram: yamlString,
    monogramStyle: yamlString,
    focusAreas: yamlString,
    profileUrl: yamlString,
    bioUrl: yamlString,
    zhUrl: yamlString,
    cvPdf: yamlPath,
    cvZhPdf: yamlPath,
    summary: yamlString,
  }),
});

const milestones = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/milestones' }),
  schema: z.object({
    order: yamlOrder,
    date: yamlString,
    tag: yamlString,
    title: yamlString,
    summary: yamlString,
    url: yamlString,
    external: yamlBool,
  }),
});

const faqs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faqs' }),
  schema: z.object({
    order: yamlOrder,
    category: z
      .enum(['research', 'collaboration'])
      .nullish()
      .transform((v) => v ?? 'research'),
    question: yamlString,
    defaultOpen: yamlBool,
  }),
});

const software = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/software' }),
  schema: z.object({
    id: z.string(),
    order: yamlOrder,
    kind: z
      .enum(['software', 'skill'])
      .nullish()
      .transform((v) => v ?? 'software'),
    name: yamlString,
    tagline: yamlString,
    version: yamlString,
    releaseDate: yamlString,
    platform: yamlString,
    license: yamlString,
    author: yamlString,
    repoUrl: yamlString,
    releaseUrl: yamlString,
    releaseLabel: yamlString,
    summary: yamlString,
    highlights: yamlStringArray,
    tags: yamlStringArray,
  }),
});

export const collections = { publications, team, milestones, faqs, software };
