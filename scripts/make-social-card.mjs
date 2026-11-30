/** Generates public/social-card.jpg (1200x630) for link previews. Run: node scripts/make-social-card.mjs */
import sharp from 'sharp';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const photo = await sharp(path.join(root, '.photo-cache', 'R56hfXl.jpeg')).resize(420, 560, { fit: 'cover', position: 'centre' }).toBuffer();
const arch = Buffer.from('<svg width="420" height="560"><path d="M0 560V210A210 210 0 0 1 420 210V560Z" fill="#fff"/></svg>');
const archPhoto = await sharp(photo).composite([{ input: arch, blend: 'dest-in' }]).png().toBuffer();
const mark = await sharp(path.join(root, 'src/assets/nav-mark.png')).resize(64, 64).png().toBuffer();
const svg = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
<rect width="1200" height="630" fill="#1f3a2e"/>
<circle cx="910" cy="300" r="268" fill="none" stroke="#e2a23b" stroke-width="5" stroke-dasharray="0.1 16" stroke-linecap="round"/>
<text x="80" y="150" font-family="Georgia, serif" font-size="22" letter-spacing="6" fill="#e2a23b">VASANT SHOBHA FOUNDATION</text>
<text x="80" y="300" font-family="Georgia, serif" font-size="108" fill="#f6f1e6">Learn,</text>
<text x="80" y="408" font-family="Georgia, serif" font-style="italic" font-size="108" fill="#e2a23b">grow,</text>
<text x="80" y="516" font-family="Georgia, serif" font-size="108" fill="#f6f1e6">enrich.</text>
<text x="80" y="580" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="#c9d3c3">Education, yoga &amp; culture for every age · Maharashtra</text>
</svg>`);
await sharp(svg).composite([{ input: archPhoto, left: 700, top: 50 }, { input: mark, left: 1090, top: 40 }]).jpeg({ quality: 88 }).toFile(path.join(root, 'public/social-card.jpg'));
console.log('social-card.jpg written');
