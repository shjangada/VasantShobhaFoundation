/**
 * Photo pipeline.
 *
 * The CSVs (Events / OurTeam) stay the editable source of truth and keep pointing at the
 * original imgur URLs. This script finds every imgur URL in the CSVs and src/data, downloads the
 * original once (cached in .photo-cache, git-ignored), and writes responsive WebP renditions to
 * public/photos plus a manifest (src/data/photoManifest.json) the <Photo> component reads.
 *
 * Any photo that is NOT in the manifest still renders - <Photo> falls back to the original URL -
 * so adding a row to a CSV never breaks the site; re-run `npm run photos` to optimize it.
 *
 * Usage: npm run photos
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cacheDir = path.join(root, '.photo-cache');
const outDir = path.join(root, 'public', 'photos');
const manifestPath = path.join(root, 'src', 'data', 'photoManifest.json');
const WIDTHS = [480, 960, 1600];
const URL_RE = /https:\/\/i\.imgur\.com\/([A-Za-z0-9]+)\.(?:png|jpe?g)/g;

fs.mkdirSync(cacheDir, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(csv|js|css|json)$/.test(e.name) && !p.endsWith('photoManifest.json')) yield p;
  }
}

const found = new Map();
for (const f of walk(path.join(root, 'src'))) {
  for (const m of fs.readFileSync(f, 'utf8').matchAll(URL_RE)) found.set(m[1], m[0]);
}

const manifest = {};
const localDir = path.join(root, 'src', 'assets', 'local-photos');
const localSources = fs.existsSync(localDir)
  ? fs.readdirSync(localDir).filter((f) => /\.(jpe?g|png)$/i.test(f)).map((f) => [f.replace(/\.\w+$/, '').toLowerCase(), path.join(localDir, f)])
  : [];
const jobs = [...[...found].sort().map(([id, url]) => ({ id, url, cached: path.join(cacheDir, path.basename(url)) })),
  ...localSources.map(([id, p]) => ({ id, url: null, cached: p }))];
for (const { id, url, cached } of jobs) {
  if (url && !fs.existsSync(cached)) {
    const res = await fetch(url);
    if (!res.ok) { console.warn(`skip ${id}: HTTP ${res.status}`); continue; }
    fs.writeFileSync(cached, Buffer.from(await res.arrayBuffer()));
  }
  const img = sharp(cached, { failOn: 'none' }).rotate();
  const meta = await img.metadata();
  const { width: w, height: h } = await sharp(cached).rotate().metadata();
  const stats = await sharp(cached).rotate().resize(8, 8, { fit: 'cover' }).removeAlpha().stats();
  const [r, g, b] = stats.channels.map((c) => Math.round(c.mean));
  const sizes = WIDTHS.filter((x) => x < w);
  sizes.push(Math.min(w, 1600));
  const unique = [...new Set(sizes)];
  const files = [];
  for (const width of unique) {
    const name = `${id}-${width}.webp`;
    await sharp(cached).rotate().resize({ width, withoutEnlargement: true })
      .webp({ quality: width >= 1600 ? 86 : 80, alphaQuality: 90 }).toFile(path.join(outDir, name));
    files.push({ file: name, width });
  }
  manifest[id] = { w, h, alpha: !!meta.hasAlpha, color: `rgb(${r},${g},${b})`, files };
  console.log(id, `${w}x${h}`, unique.join('/'));
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1) + '\n');
console.log(`\n${Object.keys(manifest).length} photos -> public/photos, manifest written.`);
