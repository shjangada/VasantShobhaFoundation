import EventsCSV from '../csv/Events.csv';
import { loadCsv, slugify } from './csv';

export const CATEGORY_ORDER = [
  'Arts & Creative',
  'Yoga & Wellness',
  'Culture & Tradition',
  'Environment & Service',
  'Community Care',
  'Education & Guidance',
];

export function normalizeEvent(row) {
  const gallery = (row.galleryPhotos || '').split('|').map((s) => s.trim()).filter(Boolean);
  const photos = gallery.length ? gallery : row.photoUrl ? [row.photoUrl] : [];
  return {
    slug: `${slugify(row.title)}-${row.sortDate || 'undated'}`,
    title: row.title,
    location: row.location,
    time: row.time,
    photo: row.photoUrl,
    photos,
    upcoming: (row.type || '').toLowerCase() === 'upcoming',
    summary: row.summary,
    category: row.category,
    sortDate: row.sortDate || '',
    year: (row.sortDate || '').slice(0, 4),
    month: (row.sortDate || '').slice(0, 7),
  };
}

export async function loadEvents() {
  const rows = await loadCsv(EventsCSV);
  const list = rows.filter((r) => r.title && r.type).map(normalizeEvent);
  // de-duplicate slugs defensively (same title + same date)
  const seen = new Map();
  list.forEach((e) => {
    const n = seen.get(e.slug) || 0;
    seen.set(e.slug, n + 1);
    if (n) e.slug = `${e.slug}-${n + 1}`;
  });
  return list;
}

export function formatMonthLabel(ym) {
  if (!ym || ym.length < 7) return 'Date to be confirmed';
  const [y, m] = ym.split('-');
  return new Date(Number(y), Number(m) - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
}

export const byNewest = (a, b) => (b.sortDate || '').localeCompare(a.sortDate || '');
export const byOldest = (a, b) => (a.sortDate || '').localeCompare(b.sortDate || '');
