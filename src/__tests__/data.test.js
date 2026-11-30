import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import { parseSchedule, formatMinutes, normalizeClass, DAYS } from '../data/classes';
import { normalizeEvent } from '../data/events';
import { PULL_QUOTES, BADGES } from '../data/team';
import { slugify } from '../data/csv';
import { resolvePhoto } from '../data/photos';

const csv = (name) => Papa.parse(fs.readFileSync(path.join(__dirname, '../csv', name), 'utf8'), { header: true, skipEmptyLines: 'greedy', transformHeader: (h) => h.trim(), transform: (v) => v.trim() }).data;

describe('class schedule parsing', () => {
  test('parses weekday + 12-hour time', () => {
    expect(parseSchedule('Sunday 5pm')).toEqual({ day: 6, minutes: 17 * 60 });
    expect(parseSchedule('Sunday 3pm')).toEqual({ day: 6, minutes: 15 * 60 });
    expect(parseSchedule('Mon 9:30 am')).toEqual({ day: 0, minutes: 9 * 60 + 30 });
    expect(parseSchedule('Saturday 12pm').minutes).toBe(12 * 60);
    expect(parseSchedule('Friday 12am').minutes).toBe(0);
  });
  test('unparseable text yields nulls instead of guesses', () => {
    expect(parseSchedule('By arrangement').day).toBeNull();
  });
  test('formats minutes', () => {
    expect(formatMinutes(17 * 60)).toBe('5 pm');
    expect(formatMinutes(9 * 60 + 30)).toBe('9:30 am');
  });
  test('every class in Classes.csv is scheduled, has a known location and a status', () => {
    const rows = csv('Classes.csv').filter((r) => r.Class).map(normalizeClass);
    expect(rows.length).toBeGreaterThan(0);
    rows.forEach((c) => {
      expect(c.scheduled).toBe(true);
      expect(DAYS[c.day]).toBeTruthy();
      expect(c.lonLat).toHaveLength(2);
    });
    expect(new Set(rows.map((c) => c.id)).size).toBe(rows.length);
  });
  test('Edison class is scheduled for Sunday 9am', () => {
    const edison = csv('Classes.csv').map(normalizeClass).find((c) => /Edison/.test(c.location));
    expect(edison.day).toBe(6);
    expect(edison.minutes).toBe(9 * 60);
  });
});

describe('events data', () => {
  const events = csv('Events.csv').filter((r) => r.title && r.type).map(normalizeEvent);
  test('keeps every event in the CSV', () => expect(events.length).toBe(19));
  test('every event has a photo and category', () => events.forEach((e) => { expect(e.photo).toMatch(/^https:/); expect(e.category).toBeTruthy(); }));
  test('slugs are URL-safe', () => events.forEach((e) => expect(e.slug).toMatch(/^[a-z0-9-]+$/)));
  test('gallery photos are split on |', () => {
    const e = events.find((x) => x.title.startsWith('Baal-Sanskaar'));
    expect(e.photos.length).toBe(5);
  });
});

describe('team pull quotes are verbatim', () => {
  const people = csv('OurTeam.csv');
  test.each(Object.entries(PULL_QUOTES))('%s', (name, quote) => {
    const bio = people.find((p) => p.Name === name).Description;
    expect(bio).toContain(quote);
  });
});

describe('team badges are stated in the biographies', () => {
  const people = csv('OurTeam.csv');
  test.each(Object.entries(BADGES))('%s', (name, badge) => {
    expect(people.find((p) => p.Name === name).Description).toContain(badge.source);
  });
});

test('slugify', () => expect(slugify('Women’s Day (Mahila Din) & Rangoli!')).toBe('women-s-day-mahila-din-rangoli'));

describe('photo manifest', () => {
  test('every imgur photo in the CSVs has optimized renditions (run `npm run photos` if this fails)', () => {
    const urls = new Set();
    ['Events.csv', 'OurTeam.csv'].forEach((f) => (fs.readFileSync(path.join(__dirname, '../csv', f), 'utf8').match(/https:\/\/i\.imgur\.com\/[A-Za-z0-9]+\.(png|jpe?g)/g) || []).forEach((u) => urls.add(u)));
    urls.forEach((u) => expect(resolvePhoto(u).known).toBe(true));
  });
  test('unknown photos fall back to the original URL', () => {
    expect(resolvePhoto('https://i.imgur.com/NOTINMANIFEST.jpeg').src).toBe('https://i.imgur.com/NOTINMANIFEST.jpeg');
  });
});
