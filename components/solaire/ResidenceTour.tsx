'use client';
// 4 · The residence, ported from Oystra's ResidenceTour: the home seen from above beside one large photograph, playing by
// itself (4.2 s a photograph; a room with several shows them all, then the plan moves on). Pointing at a room on the plan
// (or its name) jumps there and holds the tour; it also holds while the pointer rests on the photograph. It plays only on
// screen, not at all for reduced motion. Only suite 301 has its photographs (SUITE); any other home chosen in the selector
// above opens here with its outline on its floor and a quiet picture saying its photographs are in preparation.
// Data: content.ts ROOMS (zones measured on the top-down), photographs public/projects/solaire/residence/<id>(.sm).webp,
// top-down plan/top.webp; the other homes' outlines: selector/building.json.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MEDIA, ROOMS, SUITE } from './content';
import s from './solaire.module.css';
import t from './tour.module.css';

const HOLD = 4200;
const EASE = [0.16, 0.8, 0.2, 1] as const;
const still = (id: string, small = false) => `${MEDIA}/residence/${id}${small ? '.sm' : ''}.webp`;
// the plan stands upright: the top-down turned a quarter clockwise (plan/top-v.webp), the veranda and the sea at the top;
// a zone measured on the lying picture (x, y in thousandths) turns with it: (1000 − y, x)
const turn = (zone: string) => zone.split(' ').map(p => { const [x, y] = p.split(',').map(Number); return `${1000 - y},${x}`; }).join(' ');
const wash = (zone: string) => `M0 0H1000V1000H0Z M${zone.split(' ').join(' L')}Z`;
const SEQ = ROOMS.flatMap((room, r) => room.shots.map((x, k) => ({ ...x, r, k, room: room.name })));
const AHEAD = 9;
const two = (n: number) => String(n).padStart(2, '0');
const FLOOR_NAME = ['Ground floor', 'First floor', 'Second floor', 'Third floor', 'Fourth floor'];

// a home as chosen in the selector: its floor, number and facts, its outline (metres) and its floor's outline
export type Picked = { floor: number; id: string; type: string; area: string; ft: string; d: string; plate: string; others: string[]; n: number };

export default function ResidenceTour({ home, opening, onPick, onEnquire }: { home?: Picked; opening?: number; onPick: () => void; onEnquire: () => void }) {
 const full = !home || (home.floor === SUITE.floor && home.id === SUITE.id);
 const [at, setAt] = useState({ r: 0, k: 0 });
 const [pointed, setHeld] = useState(false);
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

 const plan = <div className={t.plan} data-open-target data-reveal onPointerLeave={() => setHeld(false)}>
  <img src={`${MEDIA}/plan/top-v.webp`} alt="Suite 301 seen from above, the sea side at the top: the veranda, the two bedrooms with the ensuite and the shower room, the living and dining room with the kitchen, the entry foyer" />
  <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" role="group" aria-label="Choose a room on the plan">
   {ROOMS.map((r, i) => <path key={r.id} className={t.wash} data-on={i === at.r || undefined} d={wash(turn(r.zone))} fillRule="evenodd" />)}
   {ROOMS.map((r, i) => <polygon key={r.id} className={t.zone} data-on={i === at.r || undefined} points={turn(r.zone)} pathLength={1} vectorEffect="non-scaling-stroke"
    onPointerEnter={e => { if (e.pointerType === 'mouse') { choose(i); setHeld(true); } }} onClick={() => choose(i)} aria-label={r.name} />)}
  </svg>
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
 const queue = Array.from({ length: AHEAD }, (_, i) => SEQ[(first + i) % SEQ.length]);
 const strip = <div className={t.strip} aria-label="Photographs coming next">
  <AnimatePresence mode="popLayout" initial={false}>
   {queue.map((x, i) => <motion.button key={x.id} type="button" layout data-now={i === 0 || undefined} aria-label={`${x.room}: ${x.alt}`}
    initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: .86, transition: { duration: .3 } }} transition={{ duration: .7, ease: EASE }}
    onClick={() => setAt({ r: x.r, k: x.k })}>
    <span>{x.k === 0 || i === 0 ? x.room : ' '}</span><img src={still(x.id, true)} alt="" loading="lazy" /><i />
   </motion.button>)}
  </AnimatePresence>
 </div>;

 // the home chosen below opens here: the heading, the plan and the photograph re-enter (keyed by `opening`)
 const enter = { initial: { opacity: 0, y: 26, filter: 'blur(10px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, transition: { duration: .9, ease: EASE } };
 return <div className={t.tour} data-layout="beside" data-held={held || undefined} ref={root} style={{ '--hold': `${HOLD + 900}ms` } as React.CSSProperties}>
  <div className={t.head}>
   <motion.div key={`h${opening}`} {...enter}>
    <p className={s.eyebrow}>{full ? `Selected home · Suite ${SUITE.id} · Second floor` : `Selected home · ${FLOOR_NAME[home!.floor]}`}</p>
    <h2 className={s.title}>{full ? `Suite ${SUITE.id}, room by room.` : `${home!.type.includes('Studio') ? 'Studio' : 'Home'} ${home!.id}.`}</h2>
   </motion.div>
   <div className={t.headSide} data-reveal style={{ '--i': 2 } as React.CSSProperties}>
    {full && <nav className={t.rooms} aria-label="Rooms">
     {ROOMS.map((r, i) => <button key={r.id} type="button" data-on={i === at.r || undefined} aria-pressed={i === at.r}
      onPointerEnter={e => { if (e.pointerType === 'mouse') { choose(i); setHeld(true); } }} onPointerLeave={() => setHeld(false)} onFocus={() => choose(i)} onClick={() => choose(i)}>{r.name}</button>)}
    </nav>}
    <button type="button" className={t.other} onClick={onPick}>Choose another home ↑</button>
   </div>
  </div>

  {full ? <motion.div key={`f${opening}`} className={t.stage} initial={opening ? { opacity: 0, scale: .97, filter: 'blur(8px)' } : false} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 1, ease: EASE }}>
   <div className={t.side}>{plan}</div>
   <div className={t.photoCol}>
    <button type="button" className={t.photo} data-reveal="photo" onPointerEnter={e => { if (e.pointerType === 'mouse') setHeld(true); }} onPointerLeave={() => setHeld(false)} aria-label={main.alt}>
     <AnimatePresence initial={false}>
      <motion.img key={main.id} src={still(main.id)} alt={main.alt} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .9, ease: 'easeInOut' }} />
     </AnimatePresence>
    </button>
    <div className={t.below}>{caption}<div className={t.under} data-reveal style={{ '--i': 2 } as React.CSSProperties}>{strip}<p>{main.alt}</p></div></div>
   </div>
  </motion.div> : <motion.div key={`o${home!.floor}${home!.id}${opening}`} className={t.stage} initial={{ opacity: 0, scale: .97, filter: 'blur(8px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 1, ease: EASE }}>
   <div className={t.side}>
    <div className={t.homePlan} data-open-target>
     {/* the floor turned like the suite's plan: the sea side at the top */}
     <svg viewBox="-41 -3 44 52" role="img" aria-label={`Home ${home!.id} on the ${FLOOR_NAME[home!.floor].toLowerCase()}`}>
      <g transform="rotate(90)">
       <path className={t.floor} d={home!.plate} />
       {home!.others.map((d, i) => <path key={i} className={t.other} d={d} />)}
       <path className={t.this} d={home!.d} />
      </g>
     </svg>
    </div>
   </div>
   <div className={t.photoCol}>
    <div className={t.waitPic}>
     <img src={still(home!.type.includes('Studio') ? 'g-bed1' : 'g-living')} alt="" />
     <div>
      <p className={s.eyebrow}>Home {home!.id}</p>
      <p className={t.waitLine}>Photographs of this home are in preparation.</p>
      <button type="button" className={t.other} onClick={onEnquire}>Arrange a private viewing</button>
     </div>
    </div>
    <div className={t.below}><div className={t.caption}>
     <p className={s.eyebrow}>{FLOOR_NAME[home!.floor]}</p>
     <h3 className={t.name}>{home!.type}</h3>
     <p className={t.line}>{home!.area} · {home!.ft}</p>
    </div></div>
   </div>
  </motion.div>}
 </div>;
}
