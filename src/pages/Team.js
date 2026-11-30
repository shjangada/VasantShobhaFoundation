import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Photo from '../components/Photo';
import { Arrow } from '../components/Motifs';
import { useReveal } from '../hooks/motion';
import { useAsync } from '../hooks/useAsync';
import { usePageMeta } from '../hooks/page';
import { loadTeam } from '../data/team';
import '../styles/team.css';

function Bio({ person }) {
  const [open, setOpen] = useState(false);
  const id = `bio-${person.id}`;
  const long = person.bio.length > 360;
  return (
    <div className="bio">
      <div id={id} className={`bio__text ${long && !open ? 'is-clamped' : ''}`}>
        {person.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      {long && (
        <button type="button" className="bio__toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          {open ? 'Show less' : 'Read the full biography'} <span className="bio__plus" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function Person({ person, index, feature }) {
  const ref = useReveal({ threshold: 0.12 });
  return (
    <article ref={ref} className={`person reveal ${feature ? 'person--feature' : 'person--member'} ${index % 2 ? 'is-flipped' : ''}`} aria-labelledby={`n-${person.id}`}>
      <div className="person__pic">
        <Photo src={person.photo} alt={`Portrait of ${person.name}`} sizes={feature ? '(min-width: 900px) 36vw, 80vw' : '(min-width: 900px) 20vw, 50vw'} className="person__img" ratio={feature ? '4 / 5' : '4 / 5'} position="50% 18%" />
      </div>
      <div className="person__body">
        <p className="eyebrow">{person.position}</p>
        <h3 id={`n-${person.id}`} className="person__name">{person.name}</h3>
        <p className="person__town">{person.town === 'USA' ? 'United States' : `${person.town}, Maharashtra`}</p>
        {feature && person.quote && <blockquote className="person__quote">{person.quote}</blockquote>}
        <Bio person={person} />
      </div>
    </article>
  );
}

export default function Team() {
  usePageMeta({ title: 'Our people', path: '/team', description: 'Meet the teachers, volunteers and leaders of the Vasant Shobha Foundation — educators from Mul, Chandrapur and beyond who give their time to community learning.' });
  const { data, status } = useAsync(loadTeam, []);
  const head = useReveal();
  const leaders = data?.filter((p) => p.leadership) || [];
  const others = data?.filter((p) => !p.leadership) || [];
  return (
    <main id="main" className="team">
      <header className="page-head wrap" ref={head}>
        <p className="eyebrow reveal">Our people</p>
        <h1 className="page-title reveal" style={{ '--d': '70ms' }}>Teachers, neighbours, <em>volunteers.</em></h1>
        <p className="lead reveal" style={{ '--d': '140ms' }}>Many of our educators come from the same communities they serve. They are mentors and role models — and the reason the foundation exists.</p>
      </header>

      {status === 'loading' && <p className="wrap state" role="status">Loading our team…</p>}
      {status === 'error' && <p className="wrap state is-error" role="alert">We couldn’t load the team just now. Please refresh, or <Link to="/involved#contact" className="link">write to us</Link>.</p>}

      <section className="wrap people" aria-labelledby="lead-title">
        <h2 id="lead-title" className="visually-hidden">Leadership</h2>
        {leaders.map((p, i) => <Person key={p.id} person={p} index={i} feature />)}
      </section>

      {others.length > 0 && (
        <section className="members on-dark" aria-labelledby="members-title">
          <div className="wrap">
            <p className="eyebrow">Alongside them</p>
            <h2 id="members-title" className="members__title">Members &amp; technology</h2>
            <div className="members__grid">{others.map((p, i) => <Person key={p.id} person={p} index={i} />)}</div>
          </div>
        </section>
      )}

      <section className="wrap join">
        <p className="join__line">Would you like to teach, volunteer, or simply say hello?</p>
        <Link className="btn" to="/involved#contact">Write to us <Arrow /></Link>
      </section>
    </main>
  );
}
