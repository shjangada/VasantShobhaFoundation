import manifest from './photoManifest.json';

const IMGUR = /imgur\.com\/([A-Za-z0-9]+)\./;
const base = (process.env.PUBLIC_URL || '') + '/photos/';

/** Key for a photo: imgur id for CSV photos, or the local key ("kidpic1"). */
export const photoKey = (src = '') => (src.match(IMGUR)?.[1]) || src;

/**
 * Resolve a photo URL (as written in the CSVs) to optimized renditions.
 * Unknown photos fall back to the original URL, so new CSV rows always render.
 */
export function resolvePhoto(src) {
  const entry = manifest[photoKey(src)];
  if (!entry) return { src, srcSet: undefined, width: undefined, height: undefined, color: undefined, known: false };
  const files = entry.files;
  const largest = files[files.length - 1];
  return {
    src: base + largest.file,
    srcSet: files.map((f) => `${base}${f.file} ${f.width}w`).join(', '),
    width: entry.w,
    height: entry.h,
    color: entry.color,
    ratio: entry.w / entry.h,
    known: true,
  };
}

export const hasPhoto = (src) => Boolean(manifest[photoKey(src)]);
