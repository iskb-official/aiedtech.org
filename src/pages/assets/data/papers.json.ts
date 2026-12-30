import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async () => {
  const pubs = (await getCollection('publications')).sort((a, b) => a.data.order - b.data.order);
  const milestones = (await getCollection('milestones')).sort((a, b) => a.data.order - b.data.order);

  const payload = {
    updatedAt: new Date().toISOString().slice(0, 10),
    entries: pubs.map((entry) => {
      const p = entry.data;
      const url = p.routeSection === 'external' ? p.publisherUrl : `${p.routeSection}/${p.slug}.html`;
      return {
        id: p.id,
        category: p.category,
        statusLabel: p.statusLabel,
        badgeClass: p.badgeClass,
        year: p.year,
        date: p.date,
        featuredHero: p.featuredHero,
        featuredShowcase: p.featuredShowcase,
        feedCategory: p.feedCategory,
        title: p.title,
        authors: p.authors,
        authorKeys: p.authorKeys,
        venue: p.venue,
        doi: p.doi,
        url,
        publisherUrl: p.publisherUrl,
        pdf: p.pdf,
        supplementPdf: p.supplementPdf,
        image: p.image,
        venueTag: p.venueTag,
        summary: p.summary,
        keywords: p.keywords.join(' '),
        keywordsList: p.keywords,
        apa: p.apa,
        bibtex: p.bibtex,
      };
    }),
    milestones: milestones.map((m) => ({
      date: m.data.date,
      tag: m.data.tag,
      title: m.data.title,
      summary: m.data.summary,
      url: m.data.url,
      external: m.data.external,
    })),
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
