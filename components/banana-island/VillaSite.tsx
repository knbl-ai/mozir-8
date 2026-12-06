'use client';
// Banana Island Villa (Lagos, RESID-51): a Signature project page on Solaire's anatomy. STRUCTURE (admin 2026-12-03).
// Top to bottom:
//   1 hero (drone photograph, name, place) · 2 film (final cut, nigeria-film-v2-1080p48 since 12-06; v1 before) · (Scrolling-1 placeholder removed 12-03) ·
//   Scrolling-2 (the flight into the master suite) ·
//   4 floor plan explorer (1st / 2nd floor, hover a room → its pictures) ·
//   5 location map story (Banana Island → Lagos drives) · Scrolling-3 (the pool terrace, empty → furnished, with the downloads + enquiry cards over it) · footer.
// Everything for this page: components/banana-island/*, app/banana-island-villa/, public/projects/banana-island-villa/.
import { useCallback, useEffect, useRef } from 'react';
import { MotionConfig } from 'motion/react';
import Hero from './Hero';
import FilmSection from './FilmSection';
import FloorExplorer from './FloorExplorer';
import LocationMap from './LocationMap';
import PoolScroll from './PoolScroll';
import SuiteScroll from './SuiteScroll';
import { Footer } from './Closing';
import { Motif, Stitch } from './Brand';
import v from './villa.module.css';

// the film's type: Montserrat (build_motion.py .nm 500, .fc/.eye 600), weights loaded explicitly
const FONTS = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap';

export default function VillaSite() {
 const page = useRef<HTMLDivElement>(null);
 // the page's general rule (villa.module.css): whatever is marked data-reveal arrives when it scrolls into view, once
 useEffect(() => {
  const root = page.current; if (!root) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.setAttribute('data-in', ''); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  const seen = new WeakSet<Element>();
  const scan = () => root.querySelectorAll<HTMLElement>('[data-reveal]:not([data-in])').forEach(e => { if (!seen.has(e)) { seen.add(e); io.observe(e); } });
  scan();
  const mo = new MutationObserver(scan); mo.observe(root, { childList: true, subtree: true });
  return () => { io.disconnect(); mo.disconnect(); };
 }, []);
 const go = useCallback((id: 'film' | 'floors' | 'enquire') => {
  // the enquiry lives on the pool stage: go to the point of its scroll where the card has arrived
  const pool = document.getElementById('pool-terrace'), form = document.getElementById('enquire');
  if (id === 'enquire' && pool && form && pool.contains(form)) { const r = pool.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * .82, behavior: 'smooth' }); return; }
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
 }, []);
 
 return <MotionConfig reducedMotion="user"><div className={v.page} ref={page}>
  <link rel="stylesheet" href={FONTS} precedence="default" />
  <Hero onGo={go} />
  <main>
   <FilmSection />
   <SuiteScroll top="deep" bottom="ivory" />

   <section id="floors" className={`${v.band} ${v.ivoryBand} ${v.floorsBand}`} aria-label="The floors">
    <div className={v.wide}>
     <header className={v.head} style={{ marginBottom: 0 }}>
      <Motif size={48} />
      <p className={v.eyebrow} data-reveal style={{ marginTop: 18 }}>The floors</p>
      <h2 className={v.title} data-reveal style={{ '--i': 1 } as React.CSSProperties}>Two floors, room by room</h2>
      <span style={{ marginTop: 20 }}><Stitch width={260} center /></span>
     </header>
     <FloorExplorer />
    </div>
   </section>

   <LocationMap top="ivory" />
   <PoolScroll top="ivory" bottom="deep" />
  </main>
  <Footer />
 </div></MotionConfig>;
}
