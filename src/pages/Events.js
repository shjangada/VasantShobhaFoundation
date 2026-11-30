import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Photo from '../components/Photo';
import Dialog from '../components/Dialog';
import RegisterDialog from '../components/RegisterDialog';
import { Arrow } from '../components/Motifs';
import { useReveal } from '../hooks/motion';
import { useAsync } from '../hooks/useAsync';
import { usePageMeta, SITE } from '../hooks/page';
import { loadEvents, CATEGORY_ORDER, byNewest, byOldest, formatMonthLabel } from '../data/events';
import { resolvePhoto } from '../data/photos';
import { FORMS, formUrl } from '../data/site';
import '../styles/events.css';

/* ---------- Card ---------- */
function EventCard({ event, size = 'm' }) {
  const { search } = useLocation();
  return (
    <article className={`ecard ecard--${size}`}>
      <Link to={`/events/${event.slug}${search}`} className="ecard__link">
        <Photo src={event.photo} alt="" sizes="(min-width: 1100px) 30vw, (min-width: 700px) 45vw, 92vw" className="ecard__photo" zoom ratio={Math.min(1.6, Math.max(0.8, resolvePhoto(event.photo).ratio || 1.33))} />
        <div className="ecard__body">
          <span className="ecard__cat">{event.category}</span>
          <h3 className="ecard__title">{event.title}</h3>
          <p className="ecard__meta">{event.time}</p>
          <p className="ecard__meta ecard__place">{event.location}</p>
          {event.photos.length > 1 && <span className="ecard__count">{event.photos.length} photographs</span>}
        </div>
      </Link>
    </article>
  );
}

/* ---------- Featured ---------- */
function Featured({ event, upcoming, onRegister }) {
  const ref = useReveal({ threshold: 0.1 });
  if (!event) return null;
  return (
    <section className="featured wrap reveal" ref={ref} aria-labelledby="featured-title">
      <div className="featured__art">
        <Photo src={event.photo} alt={`${event.title}, ${event.location}`} sizes="(min-width: 900px) 55vw, 92vw" className="featured__photo" eager />
      </div>
      <div className="featured__body">
        <p className="eyebrow">{upcoming ? 'Upcoming Events' : 'Past Events'}</p>
        <h2 id="featured-title" className="featured__title">{event.title}</h2>
        <p className="featured__meta"><strong>{event.time}</strong><br />{event.location}</p>
        <p className="featured__summary">{event.summary}</p>
        <div className="featured__actions">
          {upcoming && <button type="button" className="btn" onClick={() => onRegister(event)}>Sign Up <Arrow /></button>}
          <Link className={upcoming ? 'btn btn--ghost' : 'btn'} to={`/events/${event.slug}`}>{upcoming ? 'Details' : 'Photos'} <Arrow /></Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- Detail dialog ---------- */
function EventDialog({ event, onClose, onRegister, startAt = 0 }) {
  const [i, setI] = useState(Math.min(Math.max(0, startAt), Math.max(0, event.photos.length - 1)));
  const photos = event.photos;
  const step = useCallback((d) => setI((x) => (x + d + photos.length) % photos.length), [photos.length]);
  useEffect(() => {
    const onKey = (e) => {
      if (photos.length < 2) return;
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [photos.length, step]);
  const share = async () => {
    const url = `${SITE.url}/events/${event.slug}`;
    try {
      if (navigator.share) await navigator.share({ title: event.title, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2200); }
    } catch { /* user cancelled */ }
  };
  const [copied, setCopied] = useState(false);
  const cur = photos[i] && resolvePhoto(photos[i]);
  return (
    <Dialog titleId="ev-title" onClose={onClose} wide label="Close event details">
      {({ requestClose }) => (
        <div className="ev">
          <div className="ev__gallery">
            {photos.length ? (
              <>
                <div className="ev__stage">
                  <img key={photos[i]} src={cur.src} srcSet={cur.srcSet} sizes="(min-width: 820px) 55vw, 100vw" width={cur.width} height={cur.height} alt={`${event.title} — photograph ${i + 1} of ${photos.length}`} />
                  {photos.length > 1 && (
                    <>
                      <button type="button" className="ev__nav ev__nav--prev" onClick={() => step(-1)} aria-label="Previous photograph"><Arrow /></button>
                      <button type="button" className="ev__nav ev__nav--next" onClick={() => step(1)} aria-label="Next photograph"><Arrow /></button>
                      <span className="ev__count" aria-hidden="true">{i + 1} / {photos.length}</span>
                    </>
                  )}
                </div>
                {photos.length > 1 && (
                  <div className="ev__thumbs">
                    {photos.map((p, n) => (
                      <button key={p} type="button" className="ev__thumb" aria-current={n === i} aria-label={`Show photograph ${n + 1}`} onClick={() => setI(n)}>
                        <img src={resolvePhoto(p).src} alt="" loading="lazy" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : <p className="ev__nophoto">No photographs have been added for this event yet.</p>}
          </div>
          <div className="ev__info">
            <p className="eyebrow">{event.category}</p>
            <h2 id="ev-title" className="ev__title">{event.title}</h2>
            <dl className="ev__meta">
              <div><dt>When</dt><dd>{event.time}</dd></div>
              <div><dt>Location</dt><dd>{event.location}</dd></div>
            </dl>
            <p>{event.summary}</p>
            <div className="ev__actions">
              {event.upcoming && <button type="button" className="btn btn--sm" onClick={() => onRegister(event)}>Sign Up <Arrow /></button>}
              <button type="button" className="btn btn--sm btn--ghost" onClick={share}>{copied ? 'Link copied' : 'Share'}</button>
              <button type="button" className="btn btn--sm btn--ghost" onClick={requestClose}>Events</button>
            </div>
            <p className="visually-hidden" role="status">{copied ? 'Link copied to clipboard' : ''}</p>
          </div>
        </div>
      )}
    </Dialog>
  );
}

/* ---------- Page ---------- */
export default function Events() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { data: events, status } = useAsync(loadEvents, []);
  const [registering, setRegistering] = useState(null);
  const category = params.get('category') || 'All';
  const year = params.get('year') || 'All';
  const q = params.get('q') || '';
  const gallery = params.get('view') === 'gallery' || params.get('by') === 'photos';
  const group = params.get('by') === 'date' ? 'date' : 'activity';
  const startAt = Number(params.get('photo')) || 0;

  const setParam = (key, value, def = 'All') => {
    const next = new URLSearchParams(params);
    if (!value || value === def) next.delete(key); else next.set(key, value);
    setParams(next, { replace: true });
  };

  const upcoming = useMemo(() => (events || []).filter((e) => e.upcoming).sort(byOldest), [events]);
  const past = useMemo(() => (events || []).filter((e) => !e.upcoming).sort(byNewest), [events]);
  const categories = useMemo(() => CATEGORY_ORDER.filter((c) => past.some((e) => e.category === c)), [past]);
  const years = useMemo(() => [...new Set(past.map((e) => e.year).filter(Boolean))].sort().reverse(), [past]);
  const active = slug ? (events || []).find((e) => e.slug === slug) : null;

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return past.filter((e) =>
      (category === 'All' || e.category === category)
      && (year === 'All' || e.year === year)
      && (!needle || `${e.title} ${e.location} ${e.summary} ${e.category}`.toLowerCase().includes(needle)));
  }, [past, category, year, q]);

  const groups = useMemo(() => {
    const map = new Map();
    filtered.forEach((e) => {
      const key = group === 'activity' ? e.category : e.month;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(e);
    });
    let keys = [...map.keys()];
    if (group === 'activity') keys = CATEGORY_ORDER.filter((c) => map.has(c)).concat(keys.filter((k) => !CATEGORY_ORDER.includes(k)));
    return keys.map((k) => ({ key: k, label: group === 'activity' ? k : formatMonthLabel(k), items: map.get(k) }));
  }, [filtered, group]);

  const featured = upcoming[0] || past[0];

  usePageMeta(active ? {
    title: active.title,
    path: `/events/${active.slug}`,
    description: active.summary,
    image: active.photo ? (resolvePhoto(active.photo).known ? `${SITE.url}${resolvePhoto(active.photo).src}` : active.photo) : undefined,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'Event', name: active.title, description: active.summary,
      startDate: active.sortDate || undefined, eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: { '@type': 'Place', name: active.location },
      image: active.photos, organizer: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    },
  } : {
    title: 'Events', path: '/events',
    description: 'Upcoming and past events of the Vasant Shobha Foundation, by activity and by date, with photographs.',
  });

  const closeDetail = () => {
    const next = new URLSearchParams(params);
    next.delete('photo');
    navigate({ pathname: '/events', search: next.toString() ? `?${next}` : '' });
  };
  const allPhotos = useMemo(() => filtered.flatMap((e) => e.photos.map((p, n) => ({ e, p, n }))), [filtered]);
  const register = (e) => setRegistering(e);

  return (
    <main id="main" className="events">
      <header className="page-head wrap">
        <h1 className="page-title">Events</h1>
      </header>

      {status === 'loading' && <p className="wrap state" role="status">Loading events…</p>}
      {status === 'error' && <p className="wrap state is-error" role="alert">We couldn’t load the events just now. Please refresh the page.</p>}

      {events && <Featured event={featured} upcoming={Boolean(upcoming[0])} onRegister={register} />}

      {events && (
        <section className="wrap upcoming" id="upcoming" aria-labelledby="upcoming-title">
          <div className="section-bar"><h2 id="upcoming-title">Upcoming Events</h2><span className="count-pill">{upcoming.length}</span></div>
          {upcoming.length ? (
            <div className="upcoming__grid">{upcoming.map((e) => <EventCard key={e.slug} event={e} />)}</div>
          ) : (
            <div className="empty">
              <p className="empty__title">No upcoming events right now. Explore past programs below.</p>
            </div>
          )}
        </section>
      )}

      {events && (
        <section className="archive" aria-labelledby="archive-title">
          <div className="wrap">
            <div className="section-bar"><h2 id="archive-title">Past Events</h2><span className="count-pill" aria-live="polite">{filtered.length} of {past.length}</span></div>
            <div className="controls">
              <div className="field controls__search">
                <label htmlFor="ev-search">Search events</label>
                <input id="ev-search" type="search" className="input" placeholder="“Temple Cleanliness Campaign”" value={q} onChange={(e) => setParam('q', e.target.value, '')} />
              </div>
              {!gallery && (
                <div className="field">
                  <span className="label" id="grp-label">Sort by</span>
                  <div className="seg" role="group" aria-labelledby="grp-label">
                    <button type="button" aria-pressed={group === 'activity'} onClick={() => setParam('by', 'activity', 'activity')}>Activity</button>
                    <button type="button" aria-pressed={group === 'date'} onClick={() => setParam('by', 'date', 'activity')}>Date</button>
                  </div>
                </div>
              )}
              <div className="field">
                <span className="label" id="view-label">View</span>
                <div className="seg" role="group" aria-labelledby="view-label">
                  <button type="button" aria-pressed={!gallery} onClick={() => { const n = new URLSearchParams(params); n.delete('view'); if (n.get('by') === 'photos') n.delete('by'); setParams(n, { replace: true }); }}>Events</button>
                  <button type="button" aria-pressed={gallery} onClick={() => setParam('view', 'gallery', '')}>Gallery</button>
                </div>
              </div>
              <div className="field controls__chips">
                <span className="label" id="cat-label">Activity</span>
                <div className="chips" role="group" aria-labelledby="cat-label">
                  <button type="button" className="chip" aria-pressed={category === 'All'} onClick={() => setParam('category', 'All')}>All</button>
                  {categories.map((c) => <button key={c} type="button" className="chip" aria-pressed={category === c} onClick={() => setParam('category', c)}>{c}<span className="count">{past.filter((e) => e.category === c).length}</span></button>)}
                </div>
              </div>
              <div className="field controls__chips">
                <span className="label" id="yr-label">Date</span>
                <div className="chips" role="group" aria-labelledby="yr-label">
                  <button type="button" className="chip" aria-pressed={year === 'All'} onClick={() => setParam('year', 'All')}>All</button>
                  {years.map((y) => <button key={y} type="button" className="chip" aria-pressed={year === y} onClick={() => setParam('year', y)}>{y}</button>)}
                </div>
              </div>
            </div>

            {(gallery ? filtered.length === 0 : groups.length === 0) && (
              <div className="empty"><p className="empty__title">No events match this filter.</p><button type="button" className="btn btn--sm btn--ghost" onClick={() => setParams({}, { replace: true })}>Clear filters</button></div>
            )}
            {gallery && filtered.length > 0 && (
              <ul className="photowall" aria-label="Gallery of photographs from past events">
                {allPhotos.map(({ e, p, n }) => (
                  <li key={`${e.slug}-${n}`} className="photowall__item">
                    <Link to={`/events/${e.slug}?${new URLSearchParams({ ...Object.fromEntries(params), photo: n })}`} className="photowall__link">
                      <Photo src={p} alt={`${e.title}, photograph ${n + 1}`} sizes="(min-width: 1100px) 22vw, (min-width: 700px) 30vw, 46vw" className="photowall__img" ratio={Math.min(1.6, Math.max(0.7, resolvePhoto(p).ratio || 1.33))} zoom />
                      <span className="photowall__cap"><strong>{e.title}</strong><span>{e.location.split(',')[0]} · {e.year}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {!gallery && groups.map((g) => (
              <section key={g.key} className="egroup" aria-label={g.label}>
                <h3 className="egroup__title">{g.label}<span className="count-pill">{g.items.length}</span></h3>
                <div className="masonry">{g.items.map((e, n) => <EventCard key={e.slug} event={e} size={n % 5 === 0 ? 'l' : 'm'} />)}</div>
              </section>
            ))}
          </div>
        </section>
      )}

      {slug && events && !active && (
        <Dialog titleId="nf-title" onClose={closeDetail}><div className="reg__summary" style={{ borderRadius: 12 }}><h2 id="nf-title">We couldn’t find that event</h2><p>The link may be out of date. Browse the archive instead.</p><button type="button" className="btn btn--sm" onClick={closeDetail}>Back to events</button></div></Dialog>
      )}
      {active && !registering && <EventDialog key={active.slug + startAt} event={active} startAt={startAt} onClose={closeDetail} onRegister={register} />}
      {registering && (
        <RegisterDialog
          kind="event" title={registering.title}
          facts={[{ label: 'When', value: registering.time }, { label: 'Location', value: registering.location }, { label: 'Activity', value: registering.category }]}
          formSrc={formUrl(FORMS.eventSignup, { eventName: registering.title })}
          onClose={() => setRegistering(null)}
        />
      )}
    </main>
  );
}
