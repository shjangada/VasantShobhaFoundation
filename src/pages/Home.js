import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Photo from '../components/Photo';
import { Seal, ArchPath, Arrow } from '../components/Motifs';
import { useReveal, useScrollProgress } from '../hooks/motion';
import { useAsync } from '../hooks/useAsync';
import { usePageMeta } from '../hooks/page';
import { loadEvents, CATEGORY_ORDER, byNewest } from '../data/events';
import { loadClasses, scheduleLabel } from '../data/classes';
import { CHAPTERS } from '../data/site';
import '../styles/home.css';

const HERO_EMBLEM = 'https://i.imgur.com/4DKMr6Z.png';

const Line = ({ children, i }) => <span className="line"><span style={{ '--i': i }}>{children}</span></span>;

function Hero() {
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
          <p className="lead hero__lead">We provide quality education to people of all ages. Our classes meet in Mul, Chandrapur, and Nagpur, Maharashtra.</p>
          <div className="hero__actions">
            <Link className="btn" to="/events">Explore Events <Arrow /></Link>
            <Link className="btn btn--ghost" to="/involved">Get Involved</Link>
          </div>
        </div>
        <div className="hero__art">
          <ArchPath className="hero__dots" />
          <div className="hero__arch">
            <Photo src={HERO_EMBLEM} alt="The Vasant Shobha Foundation emblem: a tree of learning rising from an open book and a lotus" sizes="(min-width: 960px) 40vw, 90vw" eager fit="contain" className="hero__photo" />
          </div>
          <Seal className="hero__seal" />
        </div>
      </div>
      <a href="#story" className="hero__scroll" aria-label="Scroll to our story"><span /></a>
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
          <h2 id="origins-title" className="origins__lead reveal">
            Welcome to the <em>Vasant Shobha</em> Foundation
          </h2>
          <div className="prose reveal" style={{ '--d': '120ms' }}>
            <p className="origins__quote">Our classes include yoga, meditation, and special needs education, and we hold events in Mul, Chandrapur, and Nagpur.</p>
            <Link className="link-arrow" to="/team">Our Team <Arrow /></Link>
          </div>
        </div>
        <div className="origins__art" ref={draw}>
          <ArchPath className="origins__path" />
          <Photo src="https://i.imgur.com/SK1C6Rz.jpeg" alt="Members of the foundation gathered together in front of the Vasant Shobha Foundation banner" sizes="(min-width: 960px) 34vw, 70vw" className="origins__main" ratio="4 / 5" />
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
          <h2 id="wwd-title" className="reveal">What We Do</h2>
        </div>

        <div className="wwd__block">
          <div className="wwd__label"><h3>Classes</h3><p>We offer a diverse range of enriching and engaging courses designed to enhance your skills, spark creativity, and foster a love for lifelong learning.</p><Link className="link-arrow" to="/classes">Classes <Arrow /></Link></div>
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
                      <span className="wwd__note">{x.list[0].summary}</span>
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
        <div><h2 id="moments-title" className="reveal">Past Events</h2></div>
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
        <Link to="/events" className="moment moment--end"><span>Events</span><Arrow /></Link>
      </div>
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
        <h2 id="doors-title" className="doors__title reveal">Get Involved</h2>
        <ul className="doors__list">
          {doors.map((d, i) => (
            <li key={d.to} className="reveal" style={{ '--d': `${100 + i * 80}ms` }}>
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
    description: 'The Vasant Shobha Foundation provides quality education to people of all ages in Mul, Chandrapur, and Nagpur, Maharashtra. See our classes and events, or get in touch.',
  });
  const events = useAsync(loadEvents, []);
  const classes = useAsync(loadClasses, []);
  return (
    <main id="main">
      <Hero />
      <Welcome />
      <Chapters />
      {events.data && classes.data && <WhatWeDo events={events.data} classes={classes.data} />}
      {events.data && <Moments events={events.data} />}
      <Doors />
    </main>
  );
}
