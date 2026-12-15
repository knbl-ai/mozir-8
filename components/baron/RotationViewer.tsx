'use client';
// RESID-81: the building (Sandra's model, one daylight) in the 66 real drone photos of the site, a full turn. Drag, swipe or use the
// arrow keys to turn it; it turns by itself until the first touch. Frames: projects/habaron-hirsh-1-3-5/rotation-r1/<key>.webp (2560×1440).
import { useCallback, useEffect, useRef, useState } from 'react';
import s from './rotation.module.css';

const BASE = '/projects/habaron-hirsh-1-3-5/rotation-r1';
const FIRST = 356, COUNT = 66;
const KEYS = Array.from({ length: COUNT }, (_, i) => String(FIRST + i).padStart(4, '0'));
const url = (i: number) => `${BASE}/${KEYS[((i % COUNT) + COUNT) % COUNT]}.webp`;

export default function RotationViewer() {
 const [pos, setPos] = useState(0);            // fractional frame; the image shown is the nearest loaded one
 const [ready, setReady] = useState(0);        // frames loaded
 const [auto, setAuto] = useState(true);
 const loaded = useRef<boolean[]>(Array(COUNT).fill(false));
 const drag = useRef<{ x: number; p: number; t: number; v: number } | null>(null);
 const vel = useRef(0);
 const posRef = useRef(0);
 posRef.current = pos;

 // load every 4th frame first (a coarse turn at once), then the rest
 useEffect(() => {
  const order = [...KEYS.keys()].sort((a, b) => (a % 4 ? 1 : 0) - (b % 4 ? 1 : 0) || a - b);
  let alive = true, n = 0;
  const next = () => {
   if (!alive || n >= order.length) return;
   const i = order[n++], im = new Image();
   const done = () => { loaded.current[i] = true; setReady(r => r + 1); next(); };
   im.onload = done; im.onerror = done; im.decoding = 'async'; im.src = url(i);
  };
  for (let k = 0; k < 4; k++) next();
  return () => { alive = false; };
 }, []);

 // inertia + the slow turn until the first touch
 useEffect(() => {
  let raf = 0, last = performance.now();
  const tick = (t: number) => {
   const dt = Math.min(0.05, (t - last) / 1000); last = t;
   if (!drag.current) {
    if (Math.abs(vel.current) > 0.05) { vel.current *= Math.pow(0.04, dt); setPos(p => p + vel.current * dt); }
    else if (auto) setPos(p => p + dt * 4);       // 4 frames a second: a turn in ~16 s
   }
   raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
 }, [auto]);

 const shown = useCallback(() => {
  const base = Math.round(posRef.current);
  for (let d = 0; d < COUNT; d++) for (const i of [base - d, base + d]) if (loaded.current[((i % COUNT) + COUNT) % COUNT]) return i;
  return base;
 }, []);

 const down = (e: React.PointerEvent) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, p: pos, t: performance.now(), v: 0 }; vel.current = 0; setAuto(false); };
 const move = (e: React.PointerEvent) => {
  const d = drag.current; if (!d) return;
  const w = (e.currentTarget as HTMLElement).clientWidth, np = d.p - ((e.clientX - d.x) / w) * COUNT * 0.75;
  const now = performance.now(), dt = (now - d.t) / 1000;
  if (dt > 0.008) { d.v = (np - posRef.current) / dt; d.t = now; }
  setPos(np);
 };
 const up = () => { if (drag.current) { vel.current = Math.max(-80, Math.min(80, drag.current.v)); drag.current = null; } };
 const key = (e: React.KeyboardEvent) => { if (e.key === 'ArrowRight') { setAuto(false); setPos(p => Math.round(p) + 1); } if (e.key === 'ArrowLeft') { setAuto(false); setPos(p => Math.round(p) - 1); } };

 const cur = shown();
 return (
  <main className={s.wrap}>
   <div className={s.stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key} tabIndex={0} role="img" aria-label="BARON Tel Aviv, a full turn around the three buildings in the drone photos of the site">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className={s.img} src={url(cur)} alt="" draggable={false} />
    {ready < COUNT && <div className={s.load} style={{ width: `${(ready / COUNT) * 100}%` }} />}
   </div>
   <div className={s.bar}>
    <a href="/baron-tel-aviv" className={s.back}>← BARON Tel Aviv</a>
    <span className={s.hint}>Drag to turn · ← →</span>
    <button className={s.btn} onClick={() => setAuto(a => !a)}>{auto ? 'Pause' : 'Turn'}</button>
   </div>
  </main>
 );
}
