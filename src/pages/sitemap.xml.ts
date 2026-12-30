import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.toString() || 'https://aiedtech.org').replace(/\/$/, '');
  const today = new Date().toISOString().slice(0, 10);
  const pubs = await getCollection('publications');

  const urls: { loc: string; priority: string; freq: string; lastmod: string }[] = [
    { loc: `${origin}/`, priority: '1.0', freq: 'weekly', lastmod: today },
    { loc: `${origin}/publications.html`, priority: '0.9', freq: 'weekly', lastmod: today },
    { loc: `${origin}/about.html`, priority: '0.8', freq: 'monthly', lastmod: today },
    { loc: `${origin}/team.html`, priority: '0.8', freq: 'monthly', lastmod: today },
    { loc: `${origin}/profiles.html`, priority: '0.8', freq: 'monthly', lastmod: today },
    { loc: `${origin}/contact.html`, priority: '0.7', freq: 'monthly', lastmod: today },
    { loc: `${origin}/shakib.html`, priority: '0.9', freq: 'monthly', lastmod: today },
    { loc: `${origin}/bioshakib.html`, priority: '0.8', freq: 'monthly', lastmod: today },
    { loc: `${origin}/shakibcn.html`, priority: '0.8', freq: 'monthly', lastmod: today },
    { loc: `${origin}/jabe.html`, priority: '0.8', freq: 'monthly', lastmod: today },
    { loc: `${origin}/aiman.html`, priority: '0.8', freq: 'monthly', lastmod: today },
    { loc: `${origin}/pirzado.html`, priority: '0.7', freq: 'monthly', lastmod: today },
    { loc: `${origin}/faqs.html`, priority: '0.5', freq: 'monthly', lastmod: today },
    { loc: `${origin}/dmca.html`, priority: '0.3', freq: 'yearly', lastmod: today },
  ];

  for (const p of pubs) {
    if (p.data.routeSection === 'papers' || p.data.routeSection === 'news') {
      urls.push({
        loc: `${origin}/${p.data.routeSection}/${p.data.slug}.html`,
        priority: p.data.category === 'journal' || p.data.category === 'conference' ? '0.8' : '0.7',
        freq: 'monthly',
        lastmod: p.data.date.slice(0, 10).padEnd(10, '-01').slice(0, 10),
      });
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(
      (u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n')}\n</urlset>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
