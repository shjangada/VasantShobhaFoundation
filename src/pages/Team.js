import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Photo from '../components/Photo';
import { Arrow } from '../components/Motifs';
import { useReveal, useMediaQuery } from '../hooks/motion';
import Dialog from '../components/Dialog';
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
          {open ? 'Show less' : 'Read more'} <span className="bio__plus" aria-hidden="true" />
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
        <Photo src={person.photo} alt={`Portrait of ${person.name}`} sizes={feature ? '(min-width: 900px) 36vw, 80vw' : '(min-width: 900px) 20vw, 50vw'} className="person__img" ratio="4 / 5" position="50% 18%" eager={feature && index === 0} />
      </div>
      <div className="person__body">
        <p className="eyebrow">{person.position}</p>
        <h3 id={`n-${person.id}`} className="person__name">{person.name}</h3>
        <p className="person__town">{person.town}</p>
        {feature && person.quote && <blockquote className="person__quote">{person.quote}</blockquote>}
        <Bio person={person} />
      </div>
    </article>
  );
}

function PersonSheet({ person, onClose }) {
  return (
    <Dialog titleId="sheet-name" onClose={onClose} label="Close biography">
      <div className="psheet">
        <div className="psheet__head">
          <Photo src={person.photo} alt={`Portrait of ${person.name}`} sizes="120px" className="psheet__pic" ratio="4 / 5" position="50% 18%" />
          <div>
            <p className="eyebrow">{person.position}</p>
            <h2 id="sheet-name" className="psheet__name">{person.name}</h2>
            <p className="person__town">{person.town}</p>
            {person.badge && <span className="pcard__badge">{person.badge}</span>}
          </div>
        </div>
        {person.quote && <blockquote className="person__quote">{person.quote}</blockquote>}
        <div className="bio__text">{person.paragraphs.map((p, i) => <p key={i}>{p}</p>)}</div>
      </div>
    </Dialog>
  );
}

function PersonGrid({ people }) {
  const [open, setOpen] = useState(null);
  return (
    <section className="wrap pgrid-wrap" aria-label="Team">
      <ul className="pgrid">
        {people.map((p) => (
          <li key={p.id}>
            <button type="button" className="pcard" onClick={() => setOpen(p)} aria-haspopup="dialog">
              <Photo src={p.photo} alt="" sizes="46vw" className="pcard__pic" ratio="4 / 5" position="50% 18%" />
              {p.badge && <span className="pcard__badge">{p.badge}</span>}
              <span className="pcard__name">{p.name}</span>
              <span className="pcard__role">{p.position}</span>
              <span className="pcard__town">{p.town}</span>
            </button>
          </li>
        ))}
      </ul>
      {open && <PersonSheet person={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

export default function Team() {
  const isPhone = useMediaQuery('(max-width: 700px)');
  usePageMeta({ title: 'Our Team', path: '/team', description: 'Our dedicated team of educators and volunteers at the Vasant Shobha Foundation, many of whom hail from similar backgrounds as those we serve.' });
  const { data, status } = useAsync(loadTeam, []);
  const head = useReveal();
  const leaders = data?.filter((p) => p.leadership) || [];
  const others = data?.filter((p) => !p.leadership) || [];
  return (
    <main id="main" className="team">
      <header className="page-head wrap" ref={head}>
        <h1 className="page-title">Our Team</h1>
      </header>

      {status === 'loading' && <p className="wrap state" role="status">Loading our team…</p>}
      {status === 'error' && <p className="wrap state is-error" role="alert">We couldn’t load the team just now. Please refresh, or <Link to="/involved#contact" className="link">contact us</Link>.</p>}

      {isPhone && data && <PersonGrid people={data} />}
      {!isPhone && <section className="wrap people" aria-labelledby="lead-title">
        <h2 id="lead-title" className="visually-hidden">Leadership</h2>
        {leaders.map((p, i) => <Person key={p.id} person={p} index={i} feature />)}
      </section>}

      {!isPhone && others.length > 0 && (
        <section className="members on-dark" aria-labelledby="members-title">
          <div className="wrap">
            <h2 id="members-title" className="visually-hidden">Members</h2>
            <div className="members__grid">{others.map((p, i) => <Person key={p.id} person={p} index={i} />)}</div>
          </div>
        </section>
      )}

      <section className="wrap join">
        <p className="join__line">Get Involved</p>
        <Link className="btn" to="/involved#contact">Contact <Arrow /></Link>
      </section>
    </main>
  );
}
