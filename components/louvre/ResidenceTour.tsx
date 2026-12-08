'use client';
// 4 · The home on show (from Oystra's and Solaire's ResidenceTour): the home seen from above beside one large photograph,
// playing by itself (4.2 s a photograph). Every room on the top-down is a zone (content.ts ROOMS zone, measured on
// plan/top-v.webp): pointing at it (or tapping it on a phone) lays a soft gold veil and outline on it, names it, shows a
// preview of its photograph on the plan, and jumps the tour there (the room's tab, the large photograph) and holds it.
// Only the home on show (AG03 level 6, `hero` from the selector) has photographs; any other home chosen above opens here as
// "in production": a designed block on the dome's lattice with its type and areas, and its small plan on its floor.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HOME, MEDIA, ROOMS } from './content';
import { Slot } from './Parts';
import s from './louvre.module.css';
import t from './tour.module.css';

const HOLD = 4200;
const EASE = [0.16, 0.8, 0.2, 1] as const;
const still = (id: string, small = false) => `${MEDIA}/residence/${id}${small ? '.sm' : ''}.webp`;
// the plan stands upright: the top-down turned a quarter clockwise (plan/top-v.webp), the veranda and the sea at the top;
// a zone measured on the lying picture (x, y in thousandths) turns with it: (1000 − y, x)
const pts = (zone: string) => zone.split(' ').map(p => p.split(',').map(Number));
const mid = (zone: string) => { const q = pts(zone), xs = q.map(p => p[0]), ys = q.map(p => p[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
const wash = (zone: string) => `M0 0H1000V1000H0Z M${zone.split(' ').join(' L')}Z`;
const SEQ = ROOMS.flatMap((room, r) => room.shots.map((x, k) => ({ ...x, r, k, room: room.name })));
const AHEAD = 9;
const two = (n: number) => String(n).padStart(2, '0');
const WORD = ['', '', '', '', 'four', 'five', 'six'];

// a home as chosen in the selector: its level, (hidden) number and facts, its outline and its floor's (AG03 plan frame, metres);
// `hero` marks the home on show. The number is a key only, never shown.
export type Picked = { level: number; id: string; type: string; area: string; balcony: string; d: string; balconyD?: string; plate: string; core?: string; others: string[]; vb: string; hero: boolean };

export default function ResidenceTour({ home, opening, onPick, onEnquire }: { home?: Picked; opening?: number; onPick: () => void; onEnquire: () => void }) {
 const full = !home || home.hero;
 const [media, setMedia] = useState({ photos: false, plan: false });
 useEffect(() => {
  let gone = false;
  fetch(still(ROOMS[0].shots[0].id), { method: 'HEAD' }).then(r => { if (!gone) setMedia(m => ({ ...m, photos: r.ok })); }).catch(() => {});
  fetch(`${MEDIA}/plan/top-v.webp`, { method: 'HEAD' }).then(r => { if (!gone) setMedia(m => ({ ...m, plan: r.ok })); }).catch(() => {});
  return () => { gone = true; };
 }, []);
 const [at, setAt] = useState({ r: 0, k: 0 });
 const [pointed, setHeld] = useState(false);
 const [peek, setPeek] = useState<number | null>(null);      // the room pointed at or tapped on the plan
 const held = pointed || !full;
 const [seen, setSeen] = useState(false);
 const root = useRef<HTMLDivElement>(null);
 const elapsed = useRef(0);
 const room = ROOMS[at.r];
 const main = room.shots[Math.min(at.k, room.shots.length - 1)];
 const choose = (r: number) => setAt(a => a.r === r ? a : { r, k: 0 });

 useEffect(() => { const el = root.current; if (!el) return; const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: .4 }); io.observe(el); return () => io.disconnect(); }, []);
 useEffect(() => {
  elapsed.current = 0; root.current?.style.setProperty('--p', '0');
  const next = at.k + 1 < ROOMS[at.r].shots.length ? ROOMS[at.r].shots[at.k + 1] : ROOMS[(at.r + 1) % ROOMS.length].shots[0];
  new Image().src = still(next.id);
 }, [at]);
 useEffect(() => {
  if (!seen || held || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = 0, last = performance.now();
  const tick = (now: number) => {
   elapsed.current += Math.min(now - last, 100); last = now;
   if (elapsed.current >= HOLD) { elapsed.current = 0; setAt(a => a.k + 1 < ROOMS[a.r].shots.length ? { r: a.r, k: a.k + 1 } : { r: (a.r + 1) % ROOMS.length, k: 0 }); }
   root.current?.style.setProperty('--p', Math.min(1, elapsed.current / HOLD).toFixed(3));
   raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
 }, [seen, held]);

 const zoned = media.plan && ROOMS.some(r => r.zone);
 const plan = <div className={t.plan} data-open-target data-reveal onPointerLeave={e => { if (e.pointerType === 'mouse') { setHeld(false); setPeek(null); } }}>
  {media.plan ? <img src={`${MEDIA}/plan/top-v.webp`} alt="The home on show seen from above: the living and dining room with the kitchen, the balcony facing the Louvre, two bedrooms, the maid's room" />
   : <Slot name="The home from above" file="plan/top-v.webp" eyebrow="Photoreal top-down coming" style={{ position: 'absolute', inset: 0 }} quiet />}
  <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" role="group" aria-label="Choose a room on the plan">
   {zoned && ROOMS.map((r, i) => <path key={r.id} className={t.wash} data-on={i === at.r || undefined} d={wash(r.zone)} fillRule="evenodd" />)}
   {zoned && ROOMS.map((r, i) => <polygon key={r.id} className={t.zone} data-on={i === at.r || undefined} data-peek={i === peek || undefined} points={r.zone} pathLength={1} vectorEffect="non-scaling-stroke"
    role="button" tabIndex={0} aria-label={`${r.name}: show its photographs`}
    onPointerEnter={e => { if (e.pointerType === 'mouse') { choose(i); setHeld(true); setPeek(i); } }}
    onClick={() => { choose(i); setHeld(true); setPeek(i); }} onFocus={() => { choose(i); setPeek(i); }} onBlur={() => setPeek(null)}
    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(i); setHeld(true); setPeek(i); } }} />)}
  </svg>
  {zoned && ROOMS.map((r, i) => { const [x, y] = mid(r.zone); const up = y > 560;
   return <div key={r.id} className={t.zoneTag} data-on={i === at.r || undefined} data-peek={i === peek || undefined} data-side={x < 330 ? 'l' : x > 760 ? 'r' : undefined} data-up={up || undefined} style={{ left: `${x / 10}%`, top: `${y / 10}%` }} aria-hidden>
    {i === peek && media.photos && <img src={still(r.shots[0].id, true)} alt="" />}
    <span>{r.name}</span>{i === peek && r.shots.length > 1 && <i>{r.shots.length} photographs</i>}
   </div>; })}
 </div>;
 const caption = <div className={t.caption} aria-live="polite" data-reveal style={{ '--i': 1 } as React.CSSProperties}>
  <AnimatePresence mode="wait">
   <motion.div key={room.id} initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }} transition={{ duration: .45, ease: EASE }}>
    <p className={s.eyebrow}>{two(at.r + 1)} / {two(ROOMS.length)}</p>
    <h3 className={t.name}>{room.name}</h3>
    <p className={t.line}>{room.line}</p>
   </motion.div>
  </AnimatePresence>
 </div>;
 const first = SEQ.findIndex(x => x.id === main.id);
 const queue = Array.from({ length: Math.min(AHEAD, SEQ.length) }, (_, i) => SEQ[(first + i) % SEQ.length]);
 const strip = <div className={t.strip} aria-label="Photographs coming next">
  <AnimatePresence mode="popLayout" initial={false}>
   {queue.map((x, i) => <motion.button key={x.id} type="button" layout data-now={i === 0 || undefined} aria-label={`${x.room}: ${x.alt}`}
    initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: .86, transition: { duration: .3 } }} transition={{ duration: .7, ease: EASE }}
    onClick={() => setAt({ r: x.r, k: x.k })}>
    <span>{x.k === 0 || i === 0 ? x.room : ' '}</span>{media.photos ? <img src={still(x.id, true)} alt="" loading="lazy" /> : <b className={t.stripWait} />}<i />
   </motion.button>)}
  </AnimatePresence>
 </div>;

 // the home chosen below opens here: the heading, the plan and the photograph re-enter (keyed by `opening`)
 const enter = { initial: { opacity: 0, y: 26, filter: 'blur(10px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, transition: { duration: .9, ease: EASE } };
 return <div className={t.tour} data-layout="beside" data-held={held || undefined} ref={root} style={{ '--hold': `${HOLD + 900}ms` } as React.CSSProperties}>
  <div className={t.head}>
   <motion.div key={`h${opening}`} {...enter}>
    <p className={s.eyebrow}>{full ? `On show · Level ${WORD[HOME.level]} · ${HOME.area}` : `Selected home · Level ${WORD[home!.level]}`}</p>
    <h2 className={s.title}>{full ? 'Facing the Louvre, room by room.' : `${home!.type}, ${home!.area}.`}</h2>
   </motion.div>
   <div className={t.headSide} data-reveal style={{ '--i': 2 } as React.CSSProperties}>
    {full && <nav className={t.rooms} aria-label="Rooms">
     {ROOMS.map((r, i) => <button key={r.id} type="button" data-on={i === at.r || undefined} aria-pressed={i === at.r}
      onPointerEnter={e => { if (e.pointerType === 'mouse') { choose(i); setHeld(true); } }} onPointerLeave={() => setHeld(false)} onFocus={() => choose(i)} onClick={() => { choose(i); setPeek(null); }}>{r.name}</button>)}
    </nav>}
    <button type="button" className={t.other} onClick={onPick}>Choose another home ↑</button>
   </div>
  </div>

  {full ? <motion.div key={`f${opening}`} className={t.stage} initial={opening ? { opacity: 0, scale: .97, filter: 'blur(8px)' } : false} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 1, ease: EASE }}>
   <div className={t.side}>{plan}</div>
   <div className={t.photoCol}>
    <button type="button" className={t.photo} data-reveal="photo" onPointerEnter={e => { if (e.pointerType === 'mouse') setHeld(true); }} onPointerLeave={() => setHeld(false)} aria-label={main.alt}>
     {media.photos ? <AnimatePresence initial={false}>
      <motion.img key={main.id} src={still(main.id)} alt={main.alt} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .9, ease: 'easeInOut' }} />
     </AnimatePresence> : <Slot name={main.alt} file={`residence/${main.id}.webp`} eyebrow={`${room.name} · photograph coming`} style={{ position: 'absolute', inset: 0 }} />}
    </button>
    <div className={t.below}>{caption}<div className={t.under} data-reveal style={{ '--i': 2 } as React.CSSProperties}>{strip}<p>{main.alt}</p></div></div>
   </div>
  </motion.div> : <motion.div key={`o${home!.level}${home!.id}${opening}`} className={t.stage} initial={{ opacity: 0, scale: .97, filter: 'blur(8px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 1, ease: EASE }}>
   <div className={t.side}>
    <div className={t.homePlan} data-open-target>
     <svg viewBox={home!.vb} role="img" aria-label={`${home!.type} on level ${WORD[home!.level]}, on its floor`}>
      <path className={t.floor} d={home!.plate} />
      {home!.core && <path className={t.core} d={home!.core} />}
      {home!.others.map((d, i) => <path key={i} className={t.other} d={d} />)}
      <path className={t.this} d={home!.d} />
      {home!.balconyD && <path className={t.thisBal} d={home!.balconyD} />}
     </svg>
     <p className={t.homePlanCap}>Level {WORD[home!.level]} · the home on its floor</p>
    </div>
   </div>
   <div className={t.photoCol}>
    <div className={t.prod}>
     <svg className={t.lattice} aria-hidden>
      <defs>
       {[30, 90, 150].map(a => <pattern key={a} id={`lt${a}`} patternUnits="userSpaceOnUse" width="34" height="34" patternTransform={`rotate(${a})`}><line x1="0" y1="0" x2="0" y2="34" /></pattern>)}
       <radialGradient id="lt-fade" cx="50%" cy="50%" r="62%"><stop offset=".25" stopColor="#000" /><stop offset="1" stopColor="#fff" /></radialGradient>
       <mask id="lt-mask"><rect width="100%" height="100%" fill="url(#lt-fade)" /></mask>
      </defs>
      <g mask="url(#lt-mask)">{[30, 90, 150].map(a => <rect key={a} width="100%" height="100%" fill={`url(#lt${a})`} />)}</g>
     </svg>
     <div>
      <p className={s.eyebrow}>In production · Level {WORD[home!.level]}</p>
      <p className={t.waitLine}>This home is in production.</p>
      <p className={t.prodLine}>Its photographs and its film are coming. Until then, its plan and a private viewing are on request.</p>
      <dl className={t.prodFacts}>
       <div><dt>Type</dt><dd>{home!.type}</dd></div>
       <div><dt>Home</dt><dd>{home!.area}</dd></div>
       <div><dt>Balcony</dt><dd>{home!.balcony}</dd></div>
      </dl>
      <button type="button" className={t.other} onClick={onEnquire}>Arrange a private viewing</button>
     </div>
    </div>
   </div>
  </motion.div>}
 </div>;
}
