import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Photo from '../components/Photo';
import { Seal, ArchPath, Arrow, Vine } from '../components/Motifs';
import { useReveal, useScrollProgress } from '../hooks/motion';
import { useAsync } from '../hooks/useAsync';
import { usePageMeta } from '../hooks/page';
import { useI18n } from '../i18n';
import { burstPetals } from '../lib/delight';
import { loadEvents, CATEGORY_ORDER, byNewest, byOldest } from '../data/events';
import { loadClasses, scheduleLabel } from '../data/classes';
import { CHAPTERS } from '../data/site';
import '../styles/home.css';

const HERO_EMBLEM = 'https://i.imgur.com/4DKMr6Z.png';

const Line = ({ children, i }) => <span className="line"><span style={{ '--i': i }}>{children}</span></span>;

function Hero() {
  const { t } = useI18n();
  const ref = useScrollProgress({ mode: 'leave' });
  return (
    <section className="hero" ref={ref} aria-labelledby="hero-title">
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">Learn Grow Enrich</p>
          <h1 id="hero-title" className="hero-lines">
            <Line i={0}>Vasant Shobha</Line><Line i={1}><em>Foundation</em></Line>
          </h1>
          <p className="hero__deva deva" lang="mr">वसंत शोभा फाउंडेशन</p>
          <p className="lead hero__lead">We provide quality education to people of all ages. Our classes meet in Mul, Chandrapur, and Nagpur, Maharashtra, and in Edison, New Jersey.</p>
          <div className="hero__actions">
            <Link className="btn" to="/events">{t('hero.events')} <Arrow /></Link>
            <Link className="btn btn--ghost" to="/involved">{t('hero.involved')}</Link>
          </div>
        </div>
        <div className="hero__art">
          <ArchPath className="hero__dots" />
          <div className="hero__arch">
            <Photo src={HERO_EMBLEM} alt="The Vasant Shobha Foundation emblem: a tree of learning rising from an open book and a lotus" sizes="(min-width: 960px) 40vw, 90vw" eager fit="contain" className="hero__photo" />
          </div>
          <div className="hero__seal-tap" onPointerDown={(e) => burstPetals(e.clientX, e.clientY)}><Seal className="hero__seal" /></div>
        </div>
      </div>
      <a href="#story" className="hero__scroll" aria-label="Scroll to our story"><span /></a>
    </section>
  );
}

function HappeningNow({ events, classes }) {
  const ref = useReveal();
  const upcoming = events.filter((e) => e.upcoming).sort(byOldest);
  const recent = events.filter((e) => !e.upcoming).sort(byNewest).slice(0, 3);
  const open = classes.filter((c) => c.open);
  return (
    <section className="section now" aria-labelledby="now-title">
      <div className="wrap now__grid" ref={ref}>
        <h2 id="now-title" className="now__title reveal">What’s Happening</h2>
        <div className="now__col reveal" style={{ '--d': '80ms' }}>
          <h3 className="now__h">Upcoming Events</h3>
          {upcoming.length ? (
            <ul className="now__list">{upcoming.map((e) => <li key={e.slug}><Link to={`/events/${e.slug}`}><strong>{e.title}</strong><span>{e.time} · {e.location}</span></Link></li>)}</ul>
          ) : <p className="now__empty">No upcoming events right now. Explore past programs below.</p>}
        </div>
        <div className="now__col reveal" style={{ '--d': '160ms' }}>
          <h3 className="now__h">Class Open</h3>
          {open.length ? (
            <ul className="now__list">{open.map((c) => <li key={c.id}><Link to={`/classes?q=${encodeURIComponent(c.name)}&place=${encodeURIComponent(c.location.replace(', MH', ''))}`}><strong>{c.name}</strong><span>{c.ageGroup} · {c.location.replace(', MH', '')} · {scheduleLabel(c)}</span></Link></li>)}</ul>
          ) : <p className="now__empty">All classes are full right now.</p>}
        </div>
        <div className="now__col now__col--recent reveal" style={{ '--d': '240ms' }}>
          <h3 className="now__h">Past Events</h3>
          <ul className="now__recent">{recent.map((e) => (
            <li key={e.slug}><Link to={`/events/${e.slug}`}>
              <Photo src={e.photo} alt="" sizes="120px" className="now__thumb" ratio="1 / 1" />
              <span><strong>{e.title}</strong><span>{e.time}</span></span>
            </Link></li>))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Welcome() {
  const ref = useReveal();
  const draw = useScrollProgress({ mode: 'cross' });
  return (
    <section className="section origins" id="story" aria-labelledby="origins-title">
      <div className="wrap origins__grid">
        <div className="origins__text" ref={ref}>
          <p className="eyebrow reveal">Our Story</p>
          <h2 id="origins-title" className="origins__lead reveal reveal--left" style={{ '--d': '60ms' }}>
            Jamni had no school and <em>no teacher.</em>
          </h2>
          <div className="prose reveal" style={{ '--d': '140ms' }}>
            <p>Mrs. Shobha Chaware began her teaching career in her hometown of Jamni. There were no roads, and even getting to a school meant walking several kilometres through water. She went on to teach for 37 years in Mul, specializing in science and organizing fairs for the entire school. Outside the classroom, she taught reading and writing to people in her community who could not attend school. She has also taught Marathi to children in America during visits.</p>
            <p>Her family gave the foundation its start. Mrs. Chaware and the late Mr. Vasantrao Chaware, a doctor, devoted their lives to community service in education and health. Their daughter, Megha Jangada, began teaching in 1995, opening a computer institute in Mul after finishing her master’s degree and teaching people across her community, from students to bank managers. Since 2016 she has also taught yoga in Edison, New Jersey. Motivated by her family’s example, she started the Vasant Shobha Foundation, and her brother, Dr. Rajesh Vasantrao Chaware, carries that example forward.</p>
            <p>Today the work belongs to a whole team. Smita Shinde teaches traditional values and shlokas in the Baal Sanskar Varga. Mangala Satish Sunkarwar, a retired headmistress and co-president, heads the Baal Sanskar Varga in Mul and hosts community activities on the environment, shlokas, and Sanskrit. Teachers and volunteers in Mul, Chandrapur, and Nagpur carry the classes and events.</p>
            <Link className="link-arrow" to="/team">Meet the whole team <Arrow /></Link>
          </div>
        </div>
        <div className="origins__art" ref={draw}>
          <figure className="origins__plate">
            <Photo src="https://i.imgur.com/4oUarys.png" alt="Portrait of Mrs. Shobha Chaware" sizes="(min-width: 960px) 32vw, 70vw" className="origins__main" ratio="5 / 6" position="50% 25%" parallax />
            <figcaption><strong>Mrs. Shobha Chaware</strong><span>Taught in Mul for 37 years</span></figcaption>
          </figure>
          <Photo src="https://i.imgur.com/1oLYpEi.jpeg" alt="Volunteers and children after a temple cleanliness campaign in Mul" sizes="30vw" className="origins__inset" ratio="4 / 3" />
        </div>
      </div>
    </section>
  );
}

function Chapters() {
  const [active, setActive] = useState(0);
  const refs = useRef([]);
  const listRef = useRef(null);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver((entries) => {
      if (window.matchMedia('(max-width: 860px)').matches) return; // phones use the swipe row (below)
      entries.forEach((e) => { if (e.isIntersecting) setActive(Number(e.target.dataset.index)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  // Phones: the three pillars are a horizontal snap row; track which card is centred.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    let raf = 0;
    const onScroll = () => {
      if (raf || !window.matchMedia('(max-width: 860px)').matches) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const card = list.querySelector('.chapter');
        if (!card) return;
        const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(list).columnGap || 0);
        setActive(Math.min(CHAPTERS.length - 1, Math.max(0, Math.round(list.scrollLeft / step))));
      });
    };
    list.addEventListener('scroll', onScroll, { passive: true });
    return () => { list.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
  const goTo = (i) => {
    const list = listRef.current;
    const card = list?.querySelectorAll('.chapter')[i];
    if (card) list.scrollTo({ left: card.offsetLeft - list.offsetLeft - parseFloat(getComputedStyle(list).paddingLeft || 0), behavior: 'smooth' });
  };
  return (
    <section className="chapters on-dark" aria-labelledby="chapters-title">
      <div className="wrap chapters__grid">
        <div className="chapters__sticky" aria-hidden="true">
          <div className="chapters__arch">
            {CHAPTERS.map((c, i) => (
              <Photo key={c.id} src={c.photo} alt="" sizes="(min-width: 960px) 38vw, 90vw" className={`chapters__img ${i === active ? 'is-active' : ''}`} />
            ))}
          </div>
          <ol className="chapters__dots">
            {CHAPTERS.map((c, i) => <li key={c.id} className={i === active ? 'is-active' : ''}>{c.label}</li>)}
          </ol>
        </div>
        <div className="chapters__tabs" role="group" aria-label="Mission, vision and action">
          {CHAPTERS.map((c, i) => <button key={c.id} type="button" className={i === active ? 'is-active' : ''} aria-pressed={i === active} onClick={() => goTo(i)}>{c.label}</button>)}
        </div>
        <div className="chapters__list" ref={listRef}>
          <h2 id="chapters-title" className="visually-hidden">Mission, vision and action</h2>

          {CHAPTERS.map((c, i) => (
            <article key={c.id} className="chapter" data-index={i} ref={(el) => { refs.current[i] = el; }}>
              <Photo src={c.photo} alt={c.alt} sizes="90vw" className="chapter__mobile-img" ratio="4 / 3" parallax />
              <p className="eyebrow">{`0${i + 1}`}</p>
              <h3 className="chapter__title">{c.label}</h3>
              <p className="chapter__text">{c.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const HOW = [
  {
    label: 'Community-led',
    title: 'Local people lead',
    text: 'Our teachers and volunteers come from the towns where our classes meet. They know the families, the schools, and the temples. Each program is built around the group it serves, and local schools and community centers are our partners.',
    events: ['Baal-Sanskaar Cultural Presentations', 'Career and Study Guidance Panel with Q&A'],
  },
  {
    label: 'Environmental stewardship',
    title: 'Care for the place we share',
    text: 'Clean temples, planted trees, and saved water start with neighbors doing the work together. Our clean-ups, planting drive, and awareness talks let families of all ages take part and see the result in their own town.',
    events: ['Temple Cleanliness Campaign', 'Community Planting Drive', 'Save Water Awareness Event'],
  },
  {
    label: 'Learning across generations',
    title: 'Something for every stage of life',
    text: 'Children learn yoga, songs, and shlokas. Students hear from teachers and professionals about study and careers. Women celebrate Mahila Din with rangoli and conversation. Elders at Snehalay in Nagpur receive warm clothes and company.',
    events: ['Women\'s Day (Mahila Din) Program & Rangoli Competition', 'Clothes Distribution for the Elderly', 'Morning Yoga (Adults)'],
  },
];

function HowWeWork({ events }) {
  const ref = useReveal();
  const find = (t) => events.find((e) => e.title === t);
  return (
    <section className="section how" aria-labelledby="how-title">
      <div className="wrap how__grid" ref={ref}>
        <h2 id="how-title" className="how__title reveal reveal--left">How We Work</h2>
        <ol className="how__list">
          {HOW.map((h, i) => (
            <li key={h.label} className={`how__item reveal ${i % 2 ? 'reveal--right' : 'reveal--left'}`} style={{ '--d': `${100 + i * 90}ms` }}>
              <span className="how__num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <p className="eyebrow">{h.label}</p>
                <h3 className="how__h">{h.title}</h3>
                <p className="how__text">{h.text}</p>
                <p className="how__eg"><span>See it in:</span>{h.events.map((t) => find(t)).filter(Boolean).map((e) => <Link key={e.slug} className="link" to={`/events/${e.slug}`}>{e.title}</Link>)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const NOTE_PICK = { 'Yoga & Wellness': 'Morning Yoga (Adults)' };

function WhatWeDo({ events, classes }) {
  const [focus, setFocus] = useState(0);
  const groups = useMemo(() => CATEGORY_ORDER.map((cat) => {
    const list = events.filter((e) => e.category === cat && !e.upcoming).sort(byNewest);
    const places = [...new Set(list.map((e) => e.location.split(',').slice(-1)[0].trim()))];
    // The newest event is not always the best introduction to a category, so a few are chosen by title.
    const pick = list.find((e) => e.title === NOTE_PICK[cat]) || list[0];
    return { cat, list, places, photo: list[0]?.photo, note: pick?.summary, examples: [...new Set(list.map((e) => e.title))].slice(0, 3) };
  }).filter((g) => g.list.length), [events]);
  const header = useReveal();
  const g = groups[focus] || groups[0];
  return (
    <section className="section wwd" aria-labelledby="wwd-title">
      <div className="wrap">
        <div className="wwd__head" ref={header}>
          <h2 id="wwd-title" className="reveal">What We Do</h2>
        </div>

        <div className="wwd__block">
          <div className="wwd__label"><h3>Classes</h3><p>Weekly classes for children, young people, and adults.</p><Link className="link-arrow" to="/classes">Classes <Arrow /></Link></div>
          <ul className="wwd__classes">
            {classes.map((c) => (
              <li key={c.id}>
                <span className="wwd__cname">{c.name}</span>
                <span className="wwd__cmeta">{c.ageGroup} · {c.location.replace(', MH', '')}</span>
                <span className="wwd__cwhen">{scheduleLabel(c)}</span>
                <span className={`pill ${c.open ? 'pill--open' : 'pill--full'}`}>{c.open ? 'Class Open' : 'Class Full'}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="wwd__block wwd__block--events">
          <div className="wwd__label"><h3>Events</h3><p>Past Events, by activity.</p><Link className="link-arrow" to="/events">Events <Arrow /></Link></div>
          <div className="wwd__stage">
            <div className="wwd__photo-col" aria-hidden="true">
              <div className="wwd__arch">
                {groups.map((x, i) => x.photo && <Photo key={x.cat} src={x.photo} alt="" sizes="(min-width: 960px) 30vw, 90vw" className={`wwd__img ${i === focus ? 'is-active' : ''}`} />)}
              </div>
            </div>
            <ol className="wwd__cats">
              {groups.map((x, i) => (
                <li key={x.cat} className={i === focus ? 'is-active' : ''} onMouseEnter={() => setFocus(i)} onFocus={() => setFocus(i)}>
                  <Link to={`/events?category=${encodeURIComponent(x.cat)}`} className="wwd__cat">
                    <span className="wwd__num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="wwd__body">
                      <span className="wwd__title">{x.cat}</span>
                      <span className="wwd__note">{x.note}</span>
                      <span className="wwd__eg">{x.examples.join(' · ')}</span>
                    </span>
                    <span className="wwd__count"><b>{x.list.length}</b> {x.list.length === 1 ? 'event' : 'events'}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          {g && <p className="visually-hidden" aria-live="polite">Showing {g.cat}</p>}
        </div>
      </div>
    </section>
  );
}

/** Different spellings of the same venue in the event records. */
const VENUE_ALIASES = { 'Durga Mandir': 'Durga Maata Mandir' };

const PLACES = [
  { name: 'Mul', match: /\bMul\b/i, photoOf: 'Temple Cleanliness Campaign', alt: 'Volunteers and children after a temple cleanliness campaign in Mul' },
  { name: 'Chandrapur', match: /Chandrapur/i, photoOf: "Women's Day (Mahila Din) Program & Rangoli Competition", alt: 'Women and girls gathered for Mahila Din in Chandrapur' },
  { name: 'Nagpur', match: /Nagpur/i, zoomImg: true, photoOf: 'Clothes Distribution for the Elderly', alt: 'Residents of Snehalay Old Age Home in Nagpur' },
  { name: 'Edison', sub: 'New Jersey, USA', short: 'Edison', match: /Edison/i, photoOf: 'Yoga', alt: 'Community yoga at the Minnie B. Veal Center in Edison, New Jersey' },
];

function Places({ events, classes }) {
  const head = useReveal();
  const rows = PLACES.map((p) => {
    // "Chandrapur road" is a street in Mul, not the city, so it must not count toward Chandrapur.
    const evs = events.filter((e) => !e.upcoming && p.match.test(e.location.replace(/Chandrapur road/gi, 'road')));
    const cls = classes.filter((c) => p.match.test(c.location));
    const venues = [...new Set(evs
      .map((e) => e.location.split(',')[0].trim())
      .filter((v) => !/^(Mul|Chandrapur|Chikhli|Nagpur|Edison)$/i.test(v))
      .map((v) => VENUE_ALIASES[v] || v))];
    const photo = (events.find((e) => e.title === p.photoOf && p.match.test(e.location.replace(/Chandrapur road/gi, 'road'))) || evs[0])?.photo;
    return { ...p, evs, cls, venues, photo };
  });
  return (
    <section className="section places" aria-labelledby="places-title">
      <div className="wrap" ref={head}>
        <h2 id="places-title" className="places__title reveal reveal--left">Where We Work</h2>
      </div>
      <ol className="places__list">
        {rows.map((r, i) => (
          <li key={r.name} className={`place ${i % 2 ? 'is-flipped' : ''}`}>
            <PlaceRow r={r} flip={i % 2 === 1} />
          </li>
        ))}
      </ol>
    </section>
  );
}

function PlaceRow({ r, flip }) {
  const ref = useReveal({ threshold: 0.15 });
  return (
    <div className="wrap place__grid" ref={ref}>
      <div className="place__text">
        <h3 className={`place__name reveal ${flip ? 'reveal--right' : 'reveal--left'}`}>{r.name}{r.sub && <>{' '}<small className="place__sub">{r.sub}</small></>}</h3>
        <p className="place__stats reveal" style={{ '--d': '80ms' }}>
          {r.cls.length > 0 && <span><b>{r.cls.length}</b> {r.cls.length === 1 ? 'class' : 'classes'}</span>}
          <span><b>{r.evs.length}</b> {r.evs.length === 1 ? 'event' : 'events'}</span>
        </p>
        {r.venues.length > 0 && <p className="place__venues reveal" style={{ '--d': '140ms' }}>{r.venues.join(', ')}</p>}
        <Link className="link-arrow reveal" style={{ '--d': '200ms' }} to={`/events?q=${encodeURIComponent(r.short || r.name)}`}>Events in {r.short || r.name} <Arrow /></Link>
      </div>
      {r.photo && <Photo src={r.photo} alt={r.alt} sizes="(min-width: 960px) 46vw, 92vw" className="place__photo clip-reveal" ratio="3 / 2" imgStyle={r.zoomImg ? { objectPosition: '50% 50%', scale: '1.3' } : undefined} parallax />}
    </div>
  );
}

const PLATES = [
  { t: 'Morning Yoga (Adults)', i: 2, cls: 'full', alt: 'Adults seated in rows on a tiled courtyard during morning yoga in Mul' },
  { t: 'Temple Cleanliness Campaign', i: 0, cls: 'p2', alt: 'Children and volunteers holding brooms and buckets after cleaning a temple in Mul' },
  { t: "Women's Day (Mahila Din) Program & Rangoli Competition", i: 1, cls: 'p3', alt: 'Women and girls at the Mahila Din program in Chandrapur' },
  { t: 'Baal-Sanskaar Cultural Presentations', i: 4, cls: 'p4', alt: 'Children in costume performing at a Baal-Sanskaar presentation' },
  { t: 'Career and Study Guidance Panel with Q&A', i: 0, cls: 'p5', alt: 'Teachers and professionals seated before a hall of students at the career panel' },
  { t: 'Painting (Activity + Snacks)', i: 0, cls: 'p6', alt: 'Children’s drawing about saving the earth and saving water' },
];

function Exhibition({ events }) {
  const head = useReveal();
  const gridRef = useRef(null);
  const [current, setCurrent] = useState(0);
  // Phones: the row is a swipeable carousel. Track which photograph is centred so the others can be dimmed.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return undefined;
    let raf = 0;
    const onScroll = () => {
      if (raf || !window.matchMedia('(max-width: 860px)').matches) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const mid = grid.scrollLeft + grid.clientWidth / 2;
        let best = 0; let bestDist = Infinity;
        [...grid.children].forEach((el, i) => { const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid); if (d < bestDist) { bestDist = d; best = i; } });
        setCurrent(best);
      });
    };
    grid.addEventListener('scroll', onScroll, { passive: true });
    return () => { grid.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
  const frames = PLATES.map((p, n) => {
    const e = events.find((x) => x.title === p.t);
    return e ? { ...p, n: n + 1, e, src: e.photos[p.i] || e.photo } : null;
  }).filter(Boolean);
  const [first, ...rest] = frames;
  const Plate = ({ f, isCurrent }) => (
    <figure className={`plate plate--${f.cls} ${isCurrent ? 'is-current' : ''}`}>
      <Link to={`/events/${f.e.slug}`} className="plate__link">
        <Photo src={f.src} alt={f.alt} sizes={f.cls === 'full' ? '100vw' : '(min-width: 960px) 55vw, 92vw'} className="plate__photo" parallax />
      </Link>
      <figcaption><span className="plate__n">{String(f.n).padStart(2, '0')}</span><strong>{f.e.title}</strong><span>{f.e.location} · {f.e.time}</span></figcaption>
    </figure>
  );
  return (
    <section className="exhibit" aria-labelledby="exhibit-title">
      <div className="wrap exhibit__head" ref={head}>
        <h2 id="exhibit-title" className="reveal">Recent Events</h2>
        <Link className="link-arrow reveal" to="/events">All {events.filter((e) => !e.upcoming).length} events <Arrow /></Link>
      </div>
      {first && <Plate f={first} />}
      <div className="wrap exhibit__grid" ref={gridRef}>{rest.map((f, i) => <Plate key={f.n} f={f} isCurrent={i === current} />)}</div>
    </section>
  );
}

function Doors() {
  const ref = useReveal();
  const doors = [
    { to: '/events', t: 'Explore Events' },
    { to: '/classes', t: 'Classes' },
    { to: '/involved', t: 'Find Classes Near You' },
    { to: '/involved#contact', t: 'Contact', d: 'Feel free to send us a message and we will get back to you as soon as possible.' },
  ];
  return (
    <section className="section doors" aria-labelledby="doors-title">
      <div className="wrap" ref={ref}>
        <h2 id="doors-title" className="doors__title reveal reveal--left">Get Involved</h2>
        <ul className="doors__list">
          {doors.map((d, i) => (
            <li key={d.to} className="reveal reveal--right" style={{ '--d': `${100 + i * 80}ms` }}>
              <Link to={d.to}><span className="doors__num">{String(i + 1).padStart(2, '0')}</span><span className="doors__t">{d.t}</span><span className="doors__d">{d.d}</span><Arrow /></Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Home() {
  const mainRef = useScrollProgress({ mode: 'page' });
  usePageMeta({
    title: null,
    path: '/',
    description: 'The Vasant Shobha Foundation provides quality education to people of all ages in Mul, Chandrapur, and Nagpur, Maharashtra. See our classes and events, or get in touch.',
  });
  const events = useAsync(loadEvents, []);
  const classes = useAsync(loadClasses, []);
  return (
    <main id="main" className="home" ref={mainRef}>
      <Vine />
      <Hero />
      {events.data && classes.data && <HappeningNow events={events.data} classes={classes.data} />}
      <Welcome />
      <Chapters />
      {events.data && classes.data && <Places events={events.data} classes={classes.data} />}
      {events.data && <HowWeWork events={events.data} />}
      {events.data && classes.data && <WhatWeDo events={events.data} classes={classes.data} />}
      {events.data && <Exhibition events={events.data} />}
      <Doors />
    </main>
  );
}
