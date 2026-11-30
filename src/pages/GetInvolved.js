import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Arrow } from '../components/Motifs';
import { useReveal } from '../hooks/motion';
import { useAsync } from '../hooks/useAsync';
import { useIframeStatus } from '../hooks/useIframeStatus';
import { usePageMeta, SITE } from '../hooks/page';
import { loadClasses, scheduleLabel } from '../data/classes';
import { geocode, GeocodeError } from '../data/geocode';
import { FORMS, formUrl } from '../data/site';
import '../styles/involved.css';

const MapView = lazy(() => import('../components/MapView'));

const place = (c) => c.location.replace(/, MH$/, '');
const km = (a, b) => {
  const r = (v) => (v * Math.PI) / 180;
  const [lo1, la1] = a; const [lo2, la2] = b;
  const h = Math.sin(r(la2 - la1) / 2) ** 2 + Math.cos(r(la1)) * Math.cos(r(la2)) * Math.sin(r(lo2 - lo1) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};
const RADII = [['', 'All'], ['25', '25 km'], ['50', '50 km'], ['100', '100 km'], ['250', '250 km'], ['1000', '1000 km']];

function useResolvedClasses() {
  const { data, status } = useAsync(loadClasses, []);
  const [extra, setExtra] = useState({});
  useEffect(() => {
    if (!data) return undefined;
    let alive = true;
    (async () => {
      for (const c of data.filter((x) => !x.lonLat)) {
        try { const g = await geocode(c.location); if (alive) setExtra((e) => ({ ...e, [c.id]: g.lonLat })); }
        catch { if (alive) setExtra((e) => ({ ...e, [c.id]: false })); }
      }
    })();
    return () => { alive = false; };
  }, [data]);
  const classes = useMemo(() => (data || []).map((c) => ({ ...c, lonLat: c.lonLat || extra[c.id] || null })), [data, extra]);
  return { classes, status };
}

function Ways() {
  const ref = useReveal();
  const items = [
    { to: '/classes', t: 'Join a class', d: 'Sign up for a class that has open spaces.' },
    { to: '/events', t: 'Come to an event', d: 'See what is coming up, and look through past events.' },
    { to: '/involved?interest=help#contact', t: 'Teach or volunteer', d: 'Send us a message about how you would like to help.' },
    { to: '/involved#contact', t: 'Ask a question', d: 'Feel free to send us a message and we will get back to you as soon as possible.' },
  ];
  return (
    <section className="ways" aria-labelledby="ways-title">
      <div className="wrap" ref={ref}>
        <h2 id="ways-title" className="visually-hidden">Ways to get involved</h2>
        <ol className="ways__list">
          {items.map((w, i) => (
            <li key={w.t} className="reveal" style={{ '--d': `${i * 70}ms` }}>
              <Link to={w.to}><span className="ways__num">{String(i + 1).padStart(2, '0')}</span><span className="ways__t">{w.t}</span><span className="ways__d">{w.d}</span><Arrow /></Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Finder() {
  const { classes, status } = useResolvedClasses();
  const [query, setQuery] = useState('');
  const [radius, setRadius] = useState('');
  const [age, setAge] = useState('All');
  const [user, setUser] = useState(null);       // {lonLat,label}
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [selectedKey, setSelectedKey] = useState(null);
  const listRef = useRef(null);

  const search = async (e) => {
    e?.preventDefault();
    setError('');
    if (!query.trim()) { if (user) setUser(null); else setError('Enter a town, city, PIN code, or ZIP code.'); return; }
    setBusy(true);
    try { setUser(await geocode(query)); }
    catch (err) { if (err instanceof GeocodeError) setError(err.message); else setError('Something went wrong while searching. Please try again.'); setUser(null); }
    finally { setBusy(false); }
  };
  // eslint-disable-next-line no-unused-vars
  const locate = () => {
    if (!navigator.geolocation) { setError('Your browser can’t share your location. Type a town or postal code instead.'); return; }
    setBusy(true); setError('');
    navigator.geolocation.getCurrentPosition(
      (p) => { setUser({ lonLat: [p.coords.longitude, p.coords.latitude], label: 'your location' }); setQuery(''); setBusy(false); },
      () => { setError('We couldn’t get your location. You can type a town or postal code instead.'); setBusy(false); },
      { timeout: 10000 },
    );
  };

  const ages = [...new Set(classes.map((c) => c.ageGroup).filter(Boolean))];
  const results = useMemo(() => {
    let list = classes.filter((c) => age === 'All' || c.ageGroup === age).map((c) => ({ ...c, distance: user && c.lonLat ? km(user.lonLat, c.lonLat) : null }));
    if (user && radius) list = list.filter((c) => c.distance != null && c.distance <= Number(radius));
    return list.sort((a, b) => (a.distance ?? 1e9) - (b.distance ?? 1e9) || a.location.localeCompare(b.location));
  }, [classes, age, user, radius]);

  const places = useMemo(() => {
    const m = new Map();
    results.forEach((c) => { if (!c.lonLat) return; const k = c.location; m.set(k, { key: k, lonLat: c.lonLat, count: (m.get(k)?.count || 0) + 1 }); });
    return [...m.values()];
  }, [results]);
  const unmapped = results.filter((c) => !c.lonLat);

  const pickKey = (k) => {
    setSelectedKey((cur) => (cur === k ? null : k));
    const first = results.find((c) => c.location === k);
    if (first) document.getElementById(`res-${first.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <section className="finder" aria-labelledby="finder-title">
      <div className="wrap">
        <h2 id="finder-title" className="finder__title">Find Classes Near You</h2>
        <form className="finder__form" onSubmit={search} noValidate>
          <div className="field finder__q">
            <label htmlFor="f-q">PIN Code or ZIP Code</label>
            <input id="f-q" className="input" type="search" autoComplete="postal-code" placeholder="e.g. 442401 or 08817" value={query} onChange={(e) => setQuery(e.target.value)} aria-describedby="f-err" aria-invalid={Boolean(error)} />
          </div>
          <div className="field"><label htmlFor="f-r">Radius in km</label><select id="f-r" className="select" value={radius} onChange={(e) => setRadius(e.target.value)}>{RADII.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div className="finder__go"><button className="btn" type="submit" disabled={busy}>{busy ? 'Searching…' : 'Search'}</button></div>
          <div className="field finder__chips"><span className="label" id="f-age">Age Group</span>
            <div className="chips" role="group" aria-labelledby="f-age">
              <button type="button" className="chip" aria-pressed={age === 'All'} onClick={() => setAge('All')}>All Ages</button>
              {ages.map((a) => <button key={a} type="button" className="chip" aria-pressed={age === a} onClick={() => setAge(a)}>{a}</button>)}
            </div></div>
        </form>
        <p id="f-err" className={`hint ${error ? 'is-error' : ''} finder__err`} role="alert">{error}</p>

        {status === 'error' && <p className="state is-error" role="alert">We couldn’t load the class locations. Please refresh the page.</p>}
        {status === 'loading' && <p className="state" role="status"><span className="spinner" aria-hidden="true" /> Loading locations…</p>}

        {status === 'ready' && (
          <div className="finder__grid">
            <div className="finder__results" ref={listRef}>
              <p className="finder__count" role="status" aria-live="polite"><strong>{results.length}</strong> {results.length === 1 ? 'class' : 'classes'}</p>
              {results.length === 0 ? (
                <div className="empty"><p className="empty__title">No classes within that radius.</p></div>
              ) : (
                <ul>
                  {results.map((c) => (
                    <li key={c.id} id={`res-${c.id}`} className={c.location === selectedKey ? 'is-selected' : ''}>
                      <button type="button" className="res" aria-pressed={c.location === selectedKey} onClick={() => c.lonLat ? pickKey(c.location) : null} disabled={!c.lonLat}>
                        <span className="res__name">{c.name}</span>
                        <span className="res__meta">{c.ageGroup} · {place(c)} · {scheduleLabel(c)}</span>
                        {c.distance != null && <span className="res__dist">{c.distance < 10 ? c.distance.toFixed(1) : Math.round(c.distance)} km</span>}
                      </button>
                      <Link className="res__go" to={`/classes?q=${encodeURIComponent(c.name)}&place=${encodeURIComponent(place(c))}`} aria-label={`${c.open ? 'Sign Up' : 'Class Full'}: ${c.name} in ${place(c)}`}>{c.open ? 'Sign Up' : 'Class Full'} <Arrow /></Link>
                    </li>
                  ))}
                </ul>
              )}
              {unmapped.length > 0 && <p className="hint">{unmapped.length} {unmapped.length === 1 ? 'class has' : 'classes have'} a location we couldn’t place on the map — {unmapped.length === 1 ? 'it is' : 'they are'} still listed above.</p>}
            </div>
            <div className="finder__map">
              <Suspense fallback={<div className="map map--loading" role="status">Loading map…</div>}>
                <MapView places={places} selectedKey={selectedKey} onSelect={pickKey} user={user?.lonLat || null} />
              </Suspense>
              <p className="hint">Hold Ctrl or ⌘ and scroll to zoom. Map data © OpenStreetMap contributors.</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

const INTERESTS = {
  help: 'I would like to teach or volunteer with the foundation.',
};

function Contact() {
  const ref = useReveal();
  const [params] = useSearchParams();
  const interest = params.get('interest');
  const formSrc = formUrl(FORMS.contact, interest && INTERESTS[interest] ? { message: INTERESTS[interest] } : {});
  const { loaded, slow, onLoad } = useIframeStatus(formSrc);
  return (
    <section id="contact" className="contact on-dark" aria-labelledby="contact-title">
      <div className="wrap contact__grid" ref={ref}>
        <div className="contact__text">
          <h2 id="contact-title" className="contact__title reveal">Contact</h2>
          <p className="lead">Feel free to send us a message and we will get back to you as soon as possible. You can also email us at <a className="link" href={`mailto:${SITE.email}`}><strong>{SITE.email}</strong></a></p>
        </div>
        <div className="contact__form reveal" style={{ '--d': '200ms' }}>
          {!loaded && !slow && <div className="reg__loading" role="status"><span className="spinner" aria-hidden="true" />Loading…</div>}
          {slow && <div className="reg__loading" role="alert"><p>We could not load the contact form here.</p><a className="btn btn--sm" href={formSrc} target="_blank" rel="noopener noreferrer">Open the form in a new tab</a><p>You can also email <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p></div>}
          {!slow && <iframe key={formSrc} src={formSrc} loading="lazy" title="Contact form" onLoad={onLoad} className={loaded ? 'is-ready' : ''} allow="" />}
          <p className="hint">If the form does not load, <a className="link" href={formSrc} target="_blank" rel="noopener noreferrer">open it in a new tab</a>.</p>
        </div>
      </div>
    </section>
  );
}

export default function GetInvolved() {
  usePageMeta({ title: 'Get involved', path: '/involved', description: 'Find Vasant Shobha Foundation classes near you, and send us a message or email info@vasantshobha.org.' });
  const head = useReveal();
  return (
    <main id="main" className="involved">
      <header className="page-head wrap" ref={head}>
        <h1 className="page-title">Get Involved</h1>
      </header>
      <Ways />
      <Finder />
      <Contact />
    </main>
  );
}
