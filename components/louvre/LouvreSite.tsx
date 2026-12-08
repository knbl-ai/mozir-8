'use client';
// Louvre Abu Dhabi Residences: a Signature (luxury) project page, a demo for Beyond Real Estate (RESID-56). The six parts:
//   1 intro (pinned frame film "rain of light" → the held hero screen) · 2 film + facts · 3 jump (façade → terrace → the
//   living room) · 4 choosing a home on R-15's traced floors + the home on show, room by room · 5 location map story ·
//   6 furnishing film with "Why Saadiyat" + the enquiry · footer.
// Built from Solaire's page (components/solaire), adapted; no imports from other projects. Media slots show their designed
// empty state until their files arrive (public/projects/louvre/README.md).
import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Opening from './Opening';
import FilmSection from './FilmSection';
import ScrollFilm, { BUILD, DIVE } from './ScrollFilm';
import Enquiry, { Why } from './Enquiry';
import Footer from './Footer';
import LocationMap from './LocationMap';
import HomeSelector from './HomeSelector';
import ResidenceTour, { type Picked } from './ResidenceTour';
import s from './louvre.module.css';

const FONTS = 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;0,6..96,600;1,6..96,400&family=Jost:wght@300;400;500;600&display=swap';

export default function LouvreSite() {
 const page = useRef<HTMLDivElement>(null);
 // the page's general rule (louvre.module.css): whatever is marked data-reveal arrives when it scrolls into view, once
 useEffect(() => {
  const root = page.current; if (!root) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.setAttribute('data-in', ''); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  const seen = new WeakSet<Element>();
  const scan = () => root.querySelectorAll<HTMLElement>('[data-reveal]:not([data-in])').forEach(e => { if (!seen.has(e)) { seen.add(e); io.observe(e); } });
  scan();
  const mo = new MutationObserver(scan); mo.observe(root, { childList: true, subtree: true });
  return () => { io.disconnect(); mo.disconnect(); };
 }, []);
 // choosing a home in the selector opens it in the residence section just below (smooth scroll, the tour re-enters)
 const [home, setHome] = useState<Picked | undefined>();
 const [opening, setOpening] = useState(0);
 const openHome = useCallback((h: Picked) => {
  setHome(h); setOpening(n => n + 1);
  document.getElementById('residence')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
 }, []);
 const go = useCallback((id: 'enquire' | 'residence') => {
  if (id === 'residence') document.getElementById('homes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  else { const b = document.getElementById('build'); if (b) scrollTo({ top: b.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: 'smooth' }); }
 }, []);

 return <MotionConfig reducedMotion="user"><div className={s.page} ref={page}>
  <link rel="stylesheet" href={FONTS} precedence="default" />
  <Opening onGo={go} />
  <main>
   <FilmSection />
   <ScrollFilm film={DIVE} top="deep" bottom="ivory" />

   {/* 4 · choosing a home on the traced floors, and the home on show right under it: one light section */}
   {/* 12-08 admin: compact, and joined to the tour below (the selector shares the tour's box; little padding between) */}
   <section id="homes" className={`${s.band} ${s.ivoryBand}`} aria-label="Choose a home" style={{ padding: 'clamp(48px,5vw,88px) 0 clamp(10px,1.2vw,20px)' }}>
    <HomeSelector onOpen={openHome} />
   </section>
   <section id="residence" className={`${s.band} ${s.ivoryBand}`} aria-label="The home on show" style={{ paddingTop: 'clamp(18px,2vw,34px)', paddingBottom: 'clamp(40px,4vw,72px)' }}>
    <ResidenceTour home={home} opening={opening} onPick={() => document.getElementById('homes')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} onEnquire={() => go('enquire')} />
   </section>

   {/* 5 · location: the pinned map story */}
   <LocationMap />

   <ScrollFilm film={BUILD} top="sea" bottom="deep" over={<><Why /><Enquiry /></>} />
  </main>
  <Footer />
 </div></MotionConfig>;
}
