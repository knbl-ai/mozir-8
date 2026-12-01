'use client';
// Solaire Residence: a Signature (luxury) project page, built on the Oystra anatomy. Top to bottom:
//   1 opening (pinned frame film; hero) · 2 film + facts · 3 dive into the suite (scroll film) · 4 the residence (plan
//   beside one large photograph) · 5 home selector · 6 location map story · 7 furnishing film with Why + enquiry · 8 footer.
// Step 1 of the build (2026-11-29): the skeleton. Media slots show their designed empty state; sections 4–6 are
// placeholders until their own steps (residence tour, map, selector mock-up for the admin's OK).
import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Opening from './Opening';
import FilmSection from './FilmSection';
import ScrollFilm, { BUILD, DIVE } from './ScrollFilm';
import Enquiry, { Why } from './Enquiry';
import Footer from './Footer';
import LocationMap from './LocationMap';
import HomeSelector, { type Look } from './HomeSelector';
import SiteAerial from './SiteAerial';
import ResidenceTour, { type Picked } from './ResidenceTour';
import { FLOORS, HOME, TODO } from './content';
import { Edge, Slot, Todo } from './Parts';
import s from './solaire.module.css';

const FONTS = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..700,0..100;1,9..144,300..700,0..100&family=Hanken+Grotesk:wght@300;400;500;600&display=swap';

export default function SolaireSite() {
 const page = useRef<HTMLDivElement>(null);
 // the page's general rule (solaire.module.css): whatever is marked data-reveal arrives when it scrolls into view, once
 useEffect(() => {
  const root = page.current; if (!root) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.setAttribute('data-in', ''); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  const seen = new WeakSet<Element>();
  const scan = () => root.querySelectorAll<HTMLElement>('[data-reveal]:not([data-in])').forEach(e => { if (!seen.has(e)) { seen.add(e); io.observe(e); } });
  scan();
  const mo = new MutationObserver(scan); mo.observe(root, { childList: true, subtree: true });
  return () => { io.disconnect(); mo.disconnect(); };
 }, []);
 // choosing a home in the selector opens it in the residence section below: the home itself (its piece of the floor's
 // picture) lifts off the floor, turns a quarter and flies down while the page scrolls (1.5 s, eased), landing exactly on
 // the upright plan of the residence section, which has opened to that home meanwhile; there it dissolves into the plan
 const [home, setHome] = useState<Picked | undefined>();
 const [opening, setOpening] = useState(0);
 const openHome = useCallback((h: Picked, from: DOMRect | null, look?: Look) => {
  const sec = document.getElementById('residence'); if (!sec) return;
  const y0 = scrollY, y1 = Math.max(0, sec.getBoundingClientRect().top + scrollY - 24);
  const swap = () => { setHome(h); setOpening(n => n + 1); };
  const target = sec.querySelector('[data-open-target]')?.getBoundingClientRect();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !from || !target) { swap(); scrollTo(0, y1); return; }
  // the flyer is described by its centre, its size before turning, and its turn; it lands turned 90°, so its size before
  // turning ends as the plan's height × width
  const A = { x: from.left + from.width / 2, y: from.top + from.height / 2, w: from.width, h: from.height };
  const B = { x: target.left + target.width / 2, y: target.top - (y1 - y0) + target.height / 2, w: target.height, h: target.width };
  const g = document.createElement('div'); g.className = s.flyer; document.body.append(g);
  if (look?.image) Object.assign(g.style, { backgroundImage: `url(${look.image})`, backgroundSize: look.size, backgroundPosition: look.pos });
  const t0 = performance.now(), dur = 1500, ease = (u: number) => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  let swapped = false;
  const step = (now: number) => {
   const u = Math.min(1, (now - t0) / dur), e = ease(u), lift = Math.sin(Math.PI * u);
   scrollTo(0, y0 + (y1 - y0) * e);
   const w = A.w + (B.w - A.w) * e, hh = A.h + (B.h - A.h) * e;
   Object.assign(g.style, { width: `${w}px`, height: `${hh}px`, left: `${A.x + (B.x - A.x) * e - w / 2}px`, top: `${A.y + (B.y - A.y) * e - hh / 2 - lift * 36}px`,
    transform: `rotate(${90 * e}deg) scale(${1 + lift * .06})`, boxShadow: `0 ${10 + lift * 30}px ${24 + lift * 50}px -18px rgba(19,48,61,${.25 + lift * .25})` });
   if (!swapped && u > .5) { swapped = true; swap(); }
   if (u < 1) requestAnimationFrame(step); else { g.style.opacity = '0'; setTimeout(() => g.remove(), 900); }
  };
  requestAnimationFrame(step);
 }, []);
 const go = useCallback((id: 'enquire' | 'residence') => {
  if (id === 'residence') document.getElementById('residence')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  else { const b = document.getElementById('build'); if (b) scrollTo({ top: b.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: 'smooth' }); }
 }, []);

 return <MotionConfig reducedMotion="user"><div className={s.page} ref={page}>
  <link rel="stylesheet" href={FONTS} precedence="default" />
  <Opening onGo={go} />
  <main>
   <FilmSection />
   <ScrollFilm film={DIVE} top="deep" bottom="ivory" />

   {/* 4 · the home selector, and 5 · the residence (Oystra's ResidenceTour) right under it: one light section, so choosing a
       home opens it just below */}
   <section id="homes" className={`${s.band} ${s.ivoryBand}`} aria-label="Choose a home" style={{ paddingBottom: 'clamp(48px,6vw,96px)' }}>
    <div className={s.wide}>
     <HomeSelector onOpen={openHome} />
    </div>
   </section>
   <section id="residence" className={`${s.band} ${s.ivoryBand}`} aria-label="The residence" style={{ paddingTop: 'clamp(24px,3vw,48px)' }}>
    <ResidenceTour home={home} opening={opening} onPick={() => document.getElementById('homes')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} onEnquire={() => go('enquire')} />
    {/* the site from above with its motion graphics (SiteAerial.tsx), under the residence: it leads into the location map */}
    <div className={s.wide} style={{ marginTop: 'clamp(64px,8vw,130px)' }}>
     <figure className={s.pickPhoto}>
      <div data-reveal="photo"><SiteAerial /></div>
      <figcaption data-reveal>Solaire Residence from above, the Caribbean on the west</figcaption>
     </figure>
    </div>
   </section>

   {/* 6 · location: the pinned map story */}
   <LocationMap />

   <ScrollFilm film={BUILD} top="sea" bottom="deep" over={<><Why /><Enquiry /></>} />
  </main>
  <Footer />
 </div></MotionConfig>;
}
