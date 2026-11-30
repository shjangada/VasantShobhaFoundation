import Papa from 'papaparse';

const cache = new Map();

/** Fetch + parse a CSV once per session. Headers and cells are trimmed; blank rows dropped. */
export function loadCsv(url) {
  if (!cache.has(url)) {
    const p = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
        return res.text();
      })
      .then((text) => Papa.parse(text, {
        header: true,
        skipEmptyLines: 'greedy',
        transformHeader: (h) => h.trim(),
        transform: (v) => (typeof v === 'string' ? v.trim() : v),
      }).data)
      .catch((err) => { cache.delete(url); throw err; });
    cache.set(url, p);
  }
  return cache.get(url);
}

export const slugify = (value = '') =>
  value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
