/**
 * Geocoding via OpenStreetMap Nominatim (public, keyless, light use).
 * Results are cached in memory + localStorage. On failure we THROW — callers show an honest
 * error; we never substitute a made-up location.
 */
const ENDPOINT = 'https://nominatim.openstreetmap.org/search';
const memory = new Map();

const readStore = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const writeStore = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } };

export class GeocodeError extends Error {
  constructor(kind, message) { super(message); this.kind = kind; }
}

export async function geocode(query, { signal } = {}) {
  const q = query.trim();
  if (!q) throw new GeocodeError('empty', 'Enter a town, city, PIN code, or ZIP code.');
  // Postal codes: 6 digits = Indian PIN code, 5 digits = US ZIP code. Add the country so they resolve correctly.
  const searchText = /^\d{6}$/.test(q) ? `${q}, India` : /^\d{5}$/.test(q) ? `${q}, USA` : q;
  const key = `vsf-geo:${q.toLowerCase()}`;
  if (memory.has(key)) return memory.get(key);
  const stored = readStore(key);
  if (stored) { memory.set(key, stored); return stored; }

  let res;
  try {
    res = await fetch(`${ENDPOINT}?format=jsonv2&limit=1&q=${encodeURIComponent(searchText)}`, { signal, headers: { Accept: 'application/json' } });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new GeocodeError('network', 'We could not reach the location service. Check your connection and try again.');
  }
  if (!res.ok) throw new GeocodeError('service', 'The location service is busy right now. Please try again in a moment.');
  const rows = await res.json();
  if (!rows.length) throw new GeocodeError('not-found', `We couldn't find “${q}”. Check the PIN or ZIP code, or try the name of a nearby town.`);
  const out = { lonLat: [parseFloat(rows[0].lon), parseFloat(rows[0].lat)], label: rows[0].display_name };
  memory.set(key, out);
  writeStore(key, out);
  return out;
}
