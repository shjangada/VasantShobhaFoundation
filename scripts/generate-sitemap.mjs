/** Writes public/sitemap.xml from the static routes + every event in src/csv/Events.csv. Runs automatically before `npm run build`. */
import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://vasantshobha.org';
const slugify = (v = '') => v.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const rows = Papa.parse(fs.readFileSync(path.join(root, 'src/csv/Events.csv'), 'utf8'), { header: true, skipEmptyLines: 'greedy', transformHeader: (h) => h.trim(), transform: (v) => v.trim() }).data.filter((r) => r.title && r.type);
const seen = new Map();
const events = rows.map((r) => {
  let slug = `${slugify(r.title)}-${r.sortDate || 'undated'}`;
  const n = seen.get(slug) || 0; seen.set(slug, n + 1); if (n) slug += `-${n + 1}`;
  return { loc: `/events/${slug}`, lastmod: r.sortDate };
});
const pages = ['/', '/classes', '/events', '/team', '/involved'].map((loc) => ({ loc }));
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages, ...events].map((u) => `  <url><loc>${SITE}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(root, 'public/sitemap.xml'), xml);
console.log(`sitemap.xml: ${pages.length + events.length} URLs`);
