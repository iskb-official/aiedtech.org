import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const publications = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/publications' }),
  schema: z.object({
    id: z.string(),
    slug: z.string().default(''),
    routeSection: z.enum(['papers', 'news', 'external']).default('papers'),
    order: z.number().default(100),
    category: z.enum(['journal', 'conference', 'review', 'preprint', 'software']),
    statusLabel: z.string(),
    badgeClass: z.string().default('tag-green'),
    year: z.string(),
    date: z.string(),
    featuredHero: z.boolean().default(false),
    featuredShowcase: z.boolean().default(false),
    feedCategory: z.string().default(''),
    title: z.string(),
    authors: z.array(z.string()),
    authorKeys: z.array(z.string()).default([]),
    venue: z.string(),
    doi: z.string().default(''),
    publisherUrl: z.string().default(''),
    pdf: z.string().default(''),
    supplementPdf: z.string().default(''),
    codeUrl: z.string().default(''),
    image: z.string().default(''),
    venueTag: z.string().default(''),
    summary: z.string(),
    keywords: z.array(z.string()).default([]),
    apa: z.string().default(''),
    bibtex: z.string().default(''),
    journalMetricsHtml: z.string().default(''),
    citationMeta: z.object({
      journalTitle: z.string().optional(),
      conferenceTitle: z.string().optional(),
      volume: z.string().optional(),
      issue: z.string().optional(),
      firstpage: z.string().optional(),
      publicationDate: z.string().optional(),
      publisher: z.string().optional(),
      issn: z.string().optional(),
      authorFull: z.array(z.string()).optional(),
    }).optional(),
  }),
});

const team = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/team' }),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    altName: z.string().default(''),
    tier: z.enum(['core', 'collaborator']).default('core'),
    order: z.number().default(10),
    role: z.string(),
    institution: z.string(),
    program: z.string().default(''),
    location: z.string().default(''),
    email: z.string().default(''),
    orcid: z.string().default(''),
    scholar: z.string().default(''),
    github: z.string().default(''),
    linkedin: z.string().default(''),
    badges: z.array(z.string()).default([]),
    photo: z.string().default(''),
    monogram: z.string().default(''),
    monogramStyle: z.string().default(''),
    focusAreas: z.string().default(''),
    profileUrl: z.string().default(''),
    bioUrl: z.string().default(''),
    zhUrl: z.string().default(''),
    cvPdf: z.string().default(''),
    cvZhPdf: z.string().default(''),
    summary: z.string(),
  }),
});

const milestones = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/milestones' }),
  schema: z.object({
    order: z.number().default(10),
    date: z.string(),
    tag: z.string(),
    title: z.string(),
    summary: z.string(),
    url: z.string().default(''),
    external: z.boolean().default(false),
  }),
});

const faqs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faqs' }),
  schema: z.object({
    order: z.number().default(10),
    category: z.enum(['research', 'collaboration']).default('research'),
    question: z.string(),
    defaultOpen: z.boolean().default(false),
  }),
});

export const collections = { publications, team, milestones, faqs };
