/** Generates favicon + app icons from the namaste mark. Run: node scripts/make-icons.mjs */
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const mark = path.join(root, 'src/assets/nav-mark.png');
async function icon(size, radiusPct = 0.22, inset = 0.14) {
  const r = Math.round(size * radiusPct);
  const bg = Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" fill="#f6f1e6"/><rect x="${size * 0.04}" y="${size * 0.04}" width="${size * 0.92}" height="${size * 0.92}" rx="${r * 0.8}" fill="none" stroke="#1f3a2e" stroke-width="${Math.max(1, size * 0.025)}"/></svg>`);
  const m = await sharp(mark).resize(Math.round(size * (1 - inset * 2))).png().toBuffer();
  return sharp(bg).composite([{ input: m, gravity: 'center' }]).png().toBuffer();
}
const pub = (f) => path.join(root, 'public', f);
fs.writeFileSync(pub('icon-192.png'), await icon(192));
fs.writeFileSync(pub('icon-512.png'), await icon(512));
fs.writeFileSync(pub('apple-touch-icon.png'), await icon(180, 0.18, 0.12));
const png32 = await icon(32, 0.22, 0.1);
const png16 = await icon(16, 0.22, 0.08);
// Minimal ICO container holding PNG images
const imgs = [png16, png32];
const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(imgs.length, 4);
let offset = 6 + imgs.length * 16; const entries = []; 
imgs.forEach((buf, i) => { const e = Buffer.alloc(16); const s = i === 0 ? 16 : 32; e.writeUInt8(s, 0); e.writeUInt8(s, 1); e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(buf.length, 8); e.writeUInt32LE(offset, 12); offset += buf.length; entries.push(e); });
fs.writeFileSync(pub('favicon.ico'), Buffer.concat([header, ...entries, ...imgs]));
fs.writeFileSync(pub('favicon-32.png'), png32);
console.log('icons written');
