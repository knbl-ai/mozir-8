'use client';
// /landmark: the luxury version of the residence.tech landing (RESID-59). Three messages, one per section, each told the same way:
// message + three points → its picture → what the client gets. Scroll 1 · The island opens the page; Marketing = the campaign film;
// Technology = Scroll 2 (plan → home) + the home selector; Architecture = Scroll 3 (the room furnishes itself); then the enquiry.
// Look: residence.tech's own (admin, 2026-12-22): paper, forest, signal orange, Archivo + Plex Mono, line icons, drafting grid.
import { useCallback, useEffect, useRef } from 'react';
import Logo, { Mark } from '@/components/brand/Logo';
import IslandScroll from './IslandScroll';
import BuildScroll from './BuildScroll';
import PlanPreview from './PlanPreview';
import FilmFrame from './FilmFrame';
import Formats from './Formats';
import HomePicker from './HomePicker';
import EnquiryForm from './EnquiryForm';
import PillarMark from './PillarMark';
import Icon, { type IconName } from './Icons';
import { CREATIVE, ENQUIRY, KNOWLEDGE, TECHNOLOGY } from './content';
import s from './signature.module.css';

type Pillar = { name: string; title: string; text: string; points: readonly (readonly [string, string, string])[] };
function Message({ c, part }: { c: Pillar; part: 0 | 1 | 2 }) {
 return <header className={`${s.wrap} ${s.message}`}>
  <h2 className={s.h2} data-reveal="lines"><span className={s.markLine}><PillarMark on={part} /><i><b>{c.name}</b></i></span><span><b>{c.title}</b></span></h2>
  <div className={s.messageRow}>
   <p className={s.text} data-reveal>{c.text}</p>
   <ul className={s.points}>{c.points.map(([icon, k, v], i) => <li key={k} data-reveal style={{ ['--i' as string]: i + 1 }}><Icon name={icon as IconName} /><h3>{k}</h3><p>{v}</p></li>)}</ul>
  </div>
 </header>;
}

export default function SignatureSite() {
 const page = useRef<HTMLDivElement>(null);
 useEffect(() => {   // whatever is marked data-reveal arrives when it scrolls into view, once
  const root = page.current; if (!root) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.setAttribute('data-in', ''); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  root.querySelectorAll('[data-reveal]').forEach(e => io.observe(e));
  return () => io.disconnect();
 }, []);
 const go = useCallback((id: 'enquire' | 'creative') => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), []);

 return <div className={s.page} ref={page} lang="en" dir="ltr">
  <nav className={s.nav} aria-label="Top">
   <span className={s.navLogo}><Mark /><span className={s.word}>residence<span>.tech</span></span></span>
   <button type="button" className={s.navCta} onClick={() => go('enquire')}>Let’s talk</button>
  </nav>

  <IslandScroll onGo={go} />

  <main>
   {/* 2 · Marketing. The campaign film, then the formats it is cut into */}
   <section id="creative" className={s.band} data-first>
    <Message c={CREATIVE} part={0} />
    <FilmFrame />
    <div className={s.wrap}><Formats /></div>
   </section>

   {/* 3–4 · Technology: the blueprint becomes the home (Scroll 2), then the home selector */}
   <section className={`${s.band} ${s.forest}`} id="technology"><Message c={TECHNOLOGY} part={1} /></section>
   <PlanPreview />
   <section className={s.pickBand}><HomePicker /></section>

   {/* 5 · Architecture: Scroll 3, the room furnishes itself */}
   <section className={`${s.band} ${s.sage}`}><Message c={KNOWLEDGE} part={2} /></section>
   <BuildScroll />

   {/* 6 · Enquiry */}
   <section id="enquire" className={`${s.band} ${s.forest}`}>
    <div className={`${s.wrap} ${s.enquiry}`}>
     <div data-reveal><PillarMark on="all" /><h2 className={s.h2}>{ENQUIRY.title}</h2><p className={s.text}>{ENQUIRY.text}</p></div>
     <EnquiryForm />
    </div>
   </section>
  </main>
  <footer className={s.foot}><Logo /><a href="mailto:info@residence.tech">info@residence.tech</a></footer>
 </div>;
}
