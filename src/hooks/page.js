import { useEffect } from 'react';

export const SITE = {
  name: 'Vasant Shobha Foundation',
  url: 'https://vasantshobha.org',
  email: 'info@vasantshobha.org',
  instagram: 'https://www.instagram.com/vasantshobhafoundation/',
  defaultImage: 'https://vasantshobha.org/social-card.jpg',
};

function setMeta(selector, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    const [, key, val] = selector.match(/\[(\w+(?::\w+)?)="([^"]+)"\]/) || [];
    el.setAttribute(key, val);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

/** Per-route title, description, canonical and social tags, optionally with JSON-LD. */
export function usePageMeta({ title, description, path = '/', image, jsonLd } = {}) {
  useEffect(() => {
    const full = title ? `${title} · ${SITE.name}` : `${SITE.name} — Learn · Grow · Enrich`;
    document.title = full;
    const url = SITE.url + path;
    if (description) {
      setMeta('meta[name="description"]', 'content', description);
      setMeta('meta[property="og:description"]', 'content', description);
      setMeta('meta[name="twitter:description"]', 'content', description);
    }
    setMeta('meta[property="og:title"]', 'content', full);
    setMeta('meta[name="twitter:title"]', 'content', full);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[property="og:image"]', 'content', image || SITE.defaultImage);
    setMeta('meta[name="twitter:image"]', 'content', image || SITE.defaultImage);
    let canon = document.head.querySelector('link[rel="canonical"]');
    if (!canon) { canon = document.createElement('link'); canon.rel = 'canonical'; document.head.appendChild(canon); }
    canon.href = url;

    let ld;
    if (jsonLd) {
      ld = document.createElement('script');
      ld.type = 'application/ld+json';
      ld.dataset.route = 'true';
      ld.text = JSON.stringify(jsonLd);
      document.head.appendChild(ld);
    }
    return () => { ld?.remove(); };
  }, [title, description, path, image, jsonLd]);
}
