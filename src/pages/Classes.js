import React, { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Photo from '../components/Photo';
import RegisterDialog from '../components/RegisterDialog';
import { Arrow } from '../components/Motifs';
import { useReveal, useMediaQuery } from '../hooks/motion';
import { useAsync } from '../hooks/useAsync';
import { usePageMeta, SITE } from '../hooks/page';
import { loadClasses, scheduleLabel, DAYS, formatMinutes } from '../data/classes';
import { CLASS_PHOTOS, FORMS, formUrl } from '../data/site';
import '../styles/classes.css';

const place = (c) => c.location.replace(/, MH$/, '');
const SORTS = {
  schedule: (a, b) => (a.day ?? 9) - (b.day ?? 9) || (a.minutes ?? 0) - (b.minutes ?? 0) || a.name.localeCompare(b.name),
  location: (a, b) => a.location.localeCompare(b.location) || a.name.localeCompare(b.name),
  availability: (a, b) => Number(b.open) - Number(a.open) || a.location.localeCompare(b.location),
  age: (a, b) => a.ageGroup.localeCompare(b.ageGroup) || a.name.localeCompare(b.name),
};

function Status({ open }) {
  return <span className={`pill ${open ? 'pill--open' : 'pill--full'}`}>{open ? 'Class Open' : 'Class Full'}</span>;
}

function ClassItem({ c, selected, expanded, onSelect, onRegister }) {
  const bodyId = `cls-${c.id}`;
  const touch = useMediaQuery('(pointer: coarse)');
  const canShare = touch && typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const share = () => navigator.share({ title: c.name, text: `${c.name}: ${scheduleLabel(c)}, ${c.location} (${c.ageGroup})`, url: `${SITE.url}/classes?q=${encodeURIComponent(c.name)}&place=${encodeURIComponent(c.location.replace(/, MH$/, ''))}` }).catch(() => {});
  return (
    <li id={`item-${c.id}`} className={`cls ${selected ? 'is-selected' : ''}`}>
      <h3 className="cls__h">
        <button type="button" className="cls__head" aria-expanded={expanded} aria-controls={bodyId} onClick={() => onSelect(c.id)}>
          <span className="cls__name">{c.name}</span>
          <span className="cls__facts">
            <span>{c.ageGroup}</span><span>{place(c)}</span><span>{scheduleLabel(c)}</span>
          </span>
          <Status open={c.open} />
          <span className="cls__chev" aria-hidden="true" />
        </button>
      </h3>
      <div id={bodyId} className="cls__panel" hidden={!expanded}>
        <div className="cls__inner">
          <p className="cls__desc">{c.description}</p>
          <dl className="cls__meta">
            <div><dt>Time</dt><dd>{scheduleLabel(c)}</dd></div>
            <div><dt>Location</dt><dd>{c.location}</dd></div>
            <div><dt>Age Group</dt><dd>{c.ageGroup}</dd></div>
            <div><dt>Availability</dt><dd>{c.open ? 'Class Open' : 'Class Full'}</dd></div>
          </dl>
          {c.open
            ? <span className="cls__actions"><button type="button" className="btn btn--sm" onClick={() => onRegister(c)}>Sign Up <Arrow /></button>{canShare && <button type="button" className="btn btn--sm btn--ghost" onClick={share}>Share</button>}</span>
            : <p className="hint"><strong>Class Full</strong></p>}
        </div>
      </div>
    </li>
  );
}

function Week({ classes, selectedId, onPick }) {
  const days = DAYS.map((name, d) => ({ name, d, items: classes.filter((c) => c.day === d).sort((a, b) => a.minutes - b.minutes) }));
  const unscheduled = classes.filter((c) => !c.scheduled);
  return (
    <div className="week">
      <h3 className="week__title">Time</h3>
      <ol className="week__days">
        {days.map((day) => (
          <li key={day.name} className={`wday ${day.items.length ? 'has' : 'idle'}`}>
            <span className="wday__name">{day.name.slice(0, 3)}<span className="visually-hidden">{day.name.slice(3)}</span></span>
            {day.items.length ? (
              <ul className="wday__slots">
                {day.items.map((c) => (
                  <li key={c.id}>
                    <button type="button" className={`slot ${c.id === selectedId ? 'is-selected' : ''} ${c.open ? '' : 'is-full'}`} aria-pressed={c.id === selectedId} onClick={() => onPick(c.id)}>
                      <span className="slot__time"><span className="visually-hidden">{day.name}, </span>{formatMinutes(c.minutes)}</span>
                      <span className="slot__name">{c.name}</span>
                      <span className="slot__where">{place(c)} · {c.ageGroup}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <span className="wday__none">No classes</span>}
          </li>
        ))}
      </ol>
      {unscheduled.length > 0 && (
        <div className="week__unsched"><h4>Time</h4>
          <ul>{unscheduled.map((c) => <li key={c.id}><button type="button" className="slot" onClick={() => onPick(c.id)}><span className="slot__name">{c.name}</span><span className="slot__where">{place(c)} · {c.timeRaw || 'see description'}</span></button></li>)}</ul>
        </div>
      )}
    </div>
  );
}

export default function Classes() {
  usePageMeta({ title: 'Classes', path: '/classes', description: 'Yoga, meditation, and Baal-Sanskar classes for children and young people, plus adult classes, from the Vasant Shobha Foundation. Search by age group and location, then sign up.' });
  const { data, status } = useAsync(loadClasses, []);
  const [params, setParams] = useSearchParams();
  const [selectedId, setSelectedId] = useState(null);
  const [registering, setRegistering] = useState(null);
  const listRef = useRef(null);
  const head = useReveal();

  const q = params.get('q') || '';
  const age = params.get('age') || 'All';
  const loc = params.get('place') || 'All';
  const onlyOpen = params.get('open') === '1';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'schedule';
  const view = params.get('view') === 'week' ? 'week' : 'list';
  const set = (key, value, def = '') => { const n = new URLSearchParams(params); if (!value || value === def) n.delete(key); else n.set(key, value); setParams(n, { replace: true }); };

  const all = useMemo(() => data || [], [data]);
  const ages = [...new Set(all.map((c) => c.ageGroup).filter(Boolean))];
  const places = [...new Set(all.map(place))];
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return all.filter((c) => (age === 'All' || c.ageGroup === age) && (loc === 'All' || place(c) === loc) && (!onlyOpen || c.open)
      && (!needle || `${c.name} ${c.description} ${c.location} ${c.timeRaw} ${c.ageGroup}`.toLowerCase().includes(needle))).sort(SORTS[sort]);
  }, [all, q, age, loc, onlyOpen, sort]);
  const filtersOn = q || age !== 'All' || loc !== 'All' || onlyOpen;
  const selected = shown.find((c) => c.id === selectedId) ? selectedId : null;

  const select = (id, { scroll = false } = {}) => {
    setSelectedId((cur) => (cur === id && !scroll ? null : id));
    if (scroll) {
      set('view', 'list', 'list');
      requestAnimationFrame(() => document.getElementById(`item-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    }
  };

  return (
    <main id="main" className="classes">
      <header className="page-head wrap" ref={head}>
        <h1 className="page-title">Classes</h1>
        <p className="lead">Children and young people take part in yoga, meditation, and Baal-Sanskar classes, where they learn songs, shlokas, and traditional values. Adults have their own yoga and meditation classes, and classes in women’s education and nursing education. Between sessions, the same groups come together for drawing days, career panels with local teachers, clean-ups, and Women’s Day programs.</p>
      </header>

      <div className="strip" aria-label="Photographs from our classes and programmes">
        <div className="strip__track">
          {CLASS_PHOTOS.map((p, i) => <Photo key={p.src} src={p.src} alt={p.alt} sizes="(min-width: 900px) 24vw, 60vw" className={`strip__photo ${i % 2 ? 'is-tall' : ''}`} eager={i < 3} />)}
        </div>
      </div>

      <section className="wrap directory" aria-labelledby="dir-title">
        <h2 id="dir-title" className="visually-hidden">Class directory</h2>
        <div className="filters" role="search" aria-label="Filter classes">
          <div className="field filters__q"><label htmlFor="cls-q">Search classes</label><input id="cls-q" type="search" className="input" placeholder="Search classes..." value={q} onChange={(e) => set('q', e.target.value)} /></div>
          <div className="field"><label htmlFor="cls-sort">Sort By</label>
            <select id="cls-sort" className="select" value={sort} onChange={(e) => set('sort', e.target.value, 'schedule')}>
              <option value="schedule">Time</option><option value="location">Location</option><option value="availability">Availability</option><option value="age">Age Group</option>
            </select></div>
          <div className="field filters__chips"><span className="label" id="age-l">Age Group</span>
            <div className="chips" role="group" aria-labelledby="age-l">
              <button type="button" className="chip" aria-pressed={age === 'All'} onClick={() => set('age', 'All', 'All')}>All Ages</button>
              {ages.map((a) => <button key={a} type="button" className="chip" aria-pressed={age === a} onClick={() => set('age', a)}>{a}</button>)}
            </div></div>
          <div className="field filters__chips"><span className="label" id="pl-l">Location</span>
            <div className="chips" role="group" aria-labelledby="pl-l">
              <button type="button" className="chip" aria-pressed={loc === 'All'} onClick={() => set('place', 'All', 'All')}>All</button>
              {places.map((p) => <button key={p} type="button" className="chip" aria-pressed={loc === p} onClick={() => set('place', p)}>{p}</button>)}
              <button type="button" className="chip chip--toggle" aria-pressed={onlyOpen} onClick={() => set('open', onlyOpen ? '' : '1')}>Class Open</button>
            </div></div>
        </div>

        <div className="viewbar">
          <p className="viewbar__count" role="status" aria-live="polite"><strong>{shown.length}</strong> {shown.length === 1 ? 'class' : 'classes'}</p>
          {filtersOn && <button type="button" className="link-btn" onClick={() => setParams({}, { replace: true })}>Clear filters</button>}
          <div className="seg viewbar__seg" role="group" aria-label="View">
            <button type="button" aria-pressed={view === 'list'} onClick={() => set('view', 'list', 'list')}>List</button>
            <button type="button" aria-pressed={view === 'week'} onClick={() => set('view', 'week', 'list')}>Time</button>
          </div>
        </div>

        {status === 'loading' && <p className="state" role="status"><span className="spinner" aria-hidden="true" /> Loading classes…</p>}
        {status === 'error' && <p className="state is-error" role="alert">We couldn’t load the class list. Please refresh the page, or <Link to="/involved#contact" className="link">contact us</Link>.</p>}

        {status === 'ready' && (
          <div className={`split is-${view}`}>
            <div className="split__list" ref={listRef}>
              {shown.length === 0 ? (
                <div className="empty"><p className="empty__title">No classes match.</p><button type="button" className="btn btn--sm btn--ghost" onClick={() => setParams({}, { replace: true })}>Clear filters</button></div>
              ) : (
                <ul className="cls-list">{shown.map((c) => <ClassItem key={c.id} c={c} selected={c.id === selected} expanded={c.id === selected} onSelect={(id) => select(id)} onRegister={setRegistering} />)}</ul>
              )}
            </div>
            <aside className="split__week" aria-label="Time">
              <Week classes={shown} selectedId={selected} onPick={(id) => { setSelectedId(id); if (window.matchMedia('(max-width: 960px)').matches) select(id, { scroll: true }); else requestAnimationFrame(() => document.getElementById(`item-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })); }} />
            </aside>
          </div>
        )}
      </section>

      {registering && (
        <RegisterDialog kind="class" title={registering.name}
          facts={[{ label: 'Time', value: scheduleLabel(registering) }, { label: 'Location', value: registering.location }, { label: 'Age Group', value: registering.ageGroup }, { label: 'Availability', value: 'Class Open' }]}
          formSrc={formUrl(FORMS.classSignup, { className: registering.name, classType: registering.ageGroup })}
          onClose={() => setRegistering(null)} />
      )}
    </main>
  );
}
