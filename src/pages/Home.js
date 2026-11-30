import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Photo from '../components/Photo';
import { Seal, ArchPath, Arrow } from '../components/Motifs';
import { useReveal, useScrollProgress } from '../hooks/motion';
import { useAsync } from '../hooks/useAsync';
import { usePageMeta } from '../hooks/page';
import { loadEvents, CATEGORY_ORDER, byNewest } from '../data/events';
import { loadClasses, scheduleLabel } from '../data/classes';
import { loadTeam } from '../data/team';
import { CHAPTERS } from '../data/site';
import '../styles/home.css';

const HERO_PHOTO = 'https://i.imgur.com/R56hfXl.jpeg';

/** Editorial one-liners for each kind of programme. They summarise the event records below them. */
const CATEGORY_NOTES = {
  'Yoga & Wellness': 'Morning yoga series for adults, youth yoga with games, and yoga-and-meditation afternoons — held in Mul and in Edison, New Jersey.',
  'Arts & Creative': 'Drawing, painting and games for children and families, finished with snacks and time to share what they made.',
  'Culture & Tradition': 'Talks on Indian culture and values, and Baal-Sanskaar presentations where children perform songs, skits and shlokas.',
  'Environment & Service': 'Temple clean-ups, a community planting drive, and awareness talks on cleanliness, waste and saving water.',
  'Community Care': 'Warm clothes and time for the elderly at Snehalay in Nagpur, and a Women’s Day programme with a rangoli competition.',
  'Education & Guidance': 'Environmental education paired with academic and career guidance — including a teacher-and-professional Q&A for students.',
};

const Line = ({ children, i }) => <span className="line"><span style={{ '--i': i }}>{children}</span></span>;

function Hero() {
  const ref = useScrollProgress({ mode: 'leave' });
  return (
    <section className="hero" ref={ref} aria-labelledby="hero-title">
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">Vasant Shobha Foundation · <span lang="mr" className="deva">वसंत शोभा फाउंडेशन</span></p>
          <h1 id="hero-title" className="hero-lines">
            <Line i={0}>Learn,</Line><Line i={1}><em>grow,</em></Line><Line i={2}>enrich.</Line>
          </h1>
          <p className="lead hero__lead">Quality education, yoga and cultural learning for people of every age — taught by teachers and volunteers from the communities of Mul, Chandrapur and Nagpur in Maharashtra.</p>
          <div className="hero__actions">
            <Link className="btn" to="/classes">Find a class <Arrow /></Link>
            <Link className="btn btn--ghost" to="/events">See our events</Link>
          </div>
        </div>
        <div className="hero__art">
          <ArchPath className="hero__dots" />
          <div className="hero__arch">
            <Photo src={HERO_PHOTO} alt="Children seated together at a Baal-Sanskaar presentation, playing harmonium and tabla" sizes="(min-width: 960px) 40vw, 90vw" eager className="hero__photo" />
          </div>
          <Seal className="hero__seal" />
          <p className="hero__caption">Baal-Sanskaar presentations — Chandrapur, Chikhli &amp; Mul</p>
        </div>
      </div>
      <a href="#story" className="hero__scroll" aria-label="Scroll to our story"><span /></a>
    </section>
  );
}

function Origins({ leader }) {
  const ref = useReveal();
  const draw = useScrollProgress({ mode: 'cross' });
  return (
    <section className="section origins" id="story" aria-labelledby="origins-title">
      <div className="wrap origins__grid">
        <div className="origins__text" ref={ref}>
          <p className="eyebrow reveal">Our story</p>
          <h2 id="origins-title" className="origins__lead reveal" style={{ '--d': '80ms' }}>
            A foundation built on the idea that <em>learning</em> should reach everyone — in classrooms, courtyards and temple halls.
          </h2>
          <div className="prose reveal" style={{ '--d': '160ms' }}>
            <p>Founder Megha Jangada’s work was shaped by her parents — a teacher, Mrs. Shobha Chaware, and a doctor, Mr. Vasantrao Chaware — who devoted their lives to community service in education and health.</p>
            <p>Her own teaching began in 1995 with computer workshops in Mul. Today she teaches yoga for adults and Baal-Sanskar Varga classes for children, and the foundation carries that work forward with a team of educators across Maharashtra.</p>
            <p className="origins__gloss"><span lang="sa" className="deva">वसंत</span> — spring &nbsp;·&nbsp; <span lang="sa" className="deva">शोभा</span> — radiance, beauty</p>
            <Link className="link-arrow" to="/team">Meet the people behind it <Arrow /></Link>
          </div>
        </div>
        <div className="origins__art" ref={draw}>
          <ArchPath className="origins__path" />
          {leader && (
            <figure className="origins__portrait">
              <Photo src={leader.photo} alt={`Portrait of ${leader.name}, founder`} sizes="(min-width: 960px) 30vw, 70vw" className="origins__portrait-img" ratio="3 / 4" position="50% 20%" />
              <figcaption><strong>{leader.name}</strong><span>Founder · {leader.position}</span></figcaption>
            </figure>
          )}
          <Photo src="https://i.imgur.com/1oLYpEi.jpeg" alt="Volunteers and children after a temple cleanliness campaign in Mul" sizes="30vw" className="origins__inset" ratio="4 / 3" />
        </div>
      </div>
    </section>
  );
}

function Chapters() {
  const [active, setActive] = useState(0);
  const refs = useRef([]);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(Number(e.target.dataset.index)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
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
        <div className="chapters__list">
          <h2 id="chapters-title" className="visually-hidden">Mission, vision and action</h2>
          {CHAPTERS.map((c, i) => (
            <article key={c.id} className="chapter" data-index={i} ref={(el) => { refs.current[i] = el; }}>
              <Photo src={c.photo} alt={c.alt} sizes="90vw" className="chapter__mobile-img" ratio="4 / 3" />
              <p className="eyebrow">{`0${i + 1}`} · {c.label}</p>
              <h3 className="chapter__title">{c.title}</h3>
              <p className="chapter__text">{c.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhatWeDo({ events, classes }) {
  const [focus, setFocus] = useState(0);
  const groups = useMemo(() => CATEGORY_ORDER.map((cat) => {
    const list = events.filter((e) => e.category === cat && !e.upcoming).sort(byNewest);
    const places = [...new Set(list.map((e) => e.location.split(',').slice(-1)[0].trim()))];
    return { cat, list, places, photo: list[0]?.photo };
  }).filter((g) => g.list.length), [events]);
  const header = useReveal();
  const g = groups[focus] || groups[0];
  return (
    <section className="section wwd" aria-labelledby="wwd-title">
      <div className="wrap">
        <div className="wwd__head" ref={header}>
          <p className="eyebrow reveal">What we do</p>
          <h2 id="wwd-title" className="reveal" style={{ '--d': '80ms' }}>Weekly classes, and gatherings that bring the whole community together.</h2>
        </div>

        <div className="wwd__block">
          <div className="wwd__label"><h3>Classes</h3><p>Regular sessions you can join, for children and adults.</p><Link className="link-arrow" to="/classes">All classes <Arrow /></Link></div>
          <ul className="wwd__classes">
            {classes.map((c) => (
              <li key={c.id}>
                <span className="wwd__cname">{c.name}</span>
                <span className="wwd__cmeta">{c.ageGroup} · {c.location.replace(', MH', '')}</span>
                <span className="wwd__cwhen">{scheduleLabel(c)}</span>
                <span className={`pill ${c.open ? 'pill--open' : 'pill--full'}`}>{c.open ? 'Open' : 'Full'}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="wwd__block wwd__block--events">
          <div className="wwd__label"><h3>Gatherings &amp; service</h3><p>Six kinds of programme, documented in our archive of {events.filter((e) => !e.upcoming).length} events.</p><Link className="link-arrow" to="/events">Browse the archive <Arrow /></Link></div>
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
                      <span className="wwd__note">{CATEGORY_NOTES[x.cat]}</span>
                      <span className="wwd__eg">{x.list.slice(0, 3).map((e) => e.title).join(' · ')}</span>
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

function Moments({ events }) {
  const scroller = useRef(null);
  const frames = useMemo(() => {
    // One photograph per event first (newest first), then second and third photographs — so the strip shows variety.
    const sorted = [...events].filter((e) => !e.upcoming).sort(byNewest);
    const out = [];
    [0, 1, 2].forEach((n) => sorted.forEach((e) => { if (e.photos[n]) out.push({ src: e.photos[n], title: e.title, place: e.location, key: `${e.slug}-${n}` }); }));
    return out.slice(0, 18);
  }, [events]);
  const by = (dir) => scroller.current?.scrollBy({ left: dir * Math.min(560, scroller.current.clientWidth * 0.8), behavior: 'smooth' });
  const head = useReveal();
  return (
    <section className="moments section" aria-labelledby="moments-title">
      <div className="wrap moments__head" ref={head}>
        <div><p className="eyebrow reveal">From the archive</p><h2 id="moments-title" className="reveal" style={{ '--d': '80ms' }}>Moments from the community</h2></div>
        <div className="moments__nav">
          <button type="button" className="round-btn" onClick={() => by(-1)} aria-label="Scroll photographs left"><Arrow /></button>
          <button type="button" className="round-btn" onClick={() => by(1)} aria-label="Scroll photographs right"><Arrow /></button>
        </div>
      </div>
      <div className="moments__scroller" ref={scroller} tabIndex={0} role="region" aria-label="Photographs from past events, scrolls horizontally">
        {frames.map((f, i) => (
          <figure key={f.key} className={`moment ${i % 3 === 1 ? 'moment--tall' : ''}`}>
            <Photo src={f.src} alt={`${f.title}, ${f.place}`} sizes="(min-width: 960px) 28vw, 70vw" className="moment__photo" zoom />
            <figcaption><strong>{f.title}</strong><span>{f.place}</span></figcaption>
          </figure>
        ))}
        <Link to="/events" className="moment moment--end"><span>The full archive</span><Arrow /></Link>
      </div>
    </section>
  );
}

function Doors() {
  const ref = useReveal();
  const doors = [
    { to: '/classes', t: 'Join a class', d: 'Yoga, meditation, Baal-Sanskaar and more — see what is open near you.' },
    { to: '/events', t: 'Come to an event', d: 'Gatherings, talks and seva days. Browse what has happened and what is next.' },
    { to: '/involved', t: 'Find a location', d: 'Search the map for classes close to where you live.' },
    { to: '/involved#contact', t: 'Write to us', d: 'Questions, ideas, or an offer to help — we would love to hear from you.' },
  ];
  return (
    <section className="section doors" aria-labelledby="doors-title">
      <div className="wrap" ref={ref}>
        <p className="eyebrow reveal">Get involved</p>
        <h2 id="doors-title" className="doors__title reveal" style={{ '--d': '80ms' }}>Come learn, <em>grow</em> and enrich with us.</h2>
        <ul className="doors__list">
          {doors.map((d, i) => (
            <li key={d.to} className="reveal" style={{ '--d': `${160 + i * 90}ms` }}>
              <Link to={d.to}><span className="doors__num">{String(i + 1).padStart(2, '0')}</span><span className="doors__t">{d.t}</span><span className="doors__d">{d.d}</span><Arrow /></Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Home() {
  usePageMeta({
    title: null,
    path: '/',
    description: 'The Vasant Shobha Foundation offers quality education, yoga and cultural learning for people of every age in Mul, Chandrapur and Nagpur, Maharashtra. Find a class, browse our events, and get involved.',
  });
  const events = useAsync(loadEvents, []);
  const classes = useAsync(loadClasses, []);
  const team = useAsync(loadTeam, []);
  const leader = team.data?.find((p) => /president/i.test(p.position) && !/co-/i.test(p.position));
  return (
    <main id="main">
      <Hero />
      <Origins leader={leader} />
      <Chapters />
      {events.data && classes.data && <WhatWeDo events={events.data} classes={classes.data} />}
      {events.data && <Moments events={events.data} />}
      <Doors />
    </main>
  );
}
