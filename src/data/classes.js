import ClassesCSV from '../csv/Classes.csv';
import { loadCsv, slugify } from './csv';
import { KNOWN_LOCATIONS, normalizeLocation } from './locations';

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY_RE = /\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\b/i;
const TIME_RE = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i;

/** "Sunday 5pm" -> { day: 6, minutes: 1020 }. Returns null parts when the text isn't a weekly slot. */
export function parseSchedule(raw = '') {
  const d = raw.match(DAY_RE);
  const day = d ? ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(d[1].toLowerCase()) : null;
  const rest = d ? raw.replace(d[0], '') : raw;
  const t = rest.match(TIME_RE);
  let minutes = null;
  if (t) {
    let h = parseInt(t[1], 10);
    const m = t[2] ? parseInt(t[2], 10) : 0;
    const ap = t[3]?.toLowerCase();
    if (ap === 'pm' && h < 12) h += 12;
    if (ap === 'am' && h === 12) h = 0;
    if (h <= 24) minutes = h * 60 + m;
  }
  return { day, minutes };
}

export function formatMinutes(minutes) {
  if (minutes == null) return '';
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const ap = h24 >= 12 ? 'pm' : 'am';
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}${m ? ':' + String(m).padStart(2, '0') : ''} ${ap}`;
}

export function normalizeClass(row, index) {
  const sched = parseSchedule(row.Time);
  const loc = KNOWN_LOCATIONS[normalizeLocation(row.Location)];
  const age = (row.AgeGroup || '').trim();
  return {
    id: `${slugify(row.Class)}-${slugify(row.Location)}-${slugify(age)}-${index}`,
    name: row.Class,
    description: row.Description,
    location: row.Location,
    timeRaw: row.Time,
    day: sched.day,
    minutes: sched.minutes,
    scheduled: sched.day != null && sched.minutes != null,
    open: /^(yes|y|true|open)$/i.test((row.Status || '').trim()),
    ageGroup: age,
    lonLat: loc?.lonLat || null,
  };
}

export async function loadClasses() {
  const rows = await loadCsv(ClassesCSV);
  return rows.filter((r) => r.Class).map(normalizeClass);
}

export const scheduleLabel = (c) =>
  c.scheduled ? `${DAYS[c.day]}s · ${formatMinutes(c.minutes)}` : c.timeRaw;
