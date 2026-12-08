'use client';
// 1 · The intro's motion layer (admin 2026-12-07: "make the scroll-1 transition a piece of motion-graphics art"): drawn over
// the frames, driven by film time (seconds of the S1 take, 0–14) from Opening's tick, never by React state.
//   0–1.8 s   the dome: the cage's own law drawn in gold over the canopy (four-pointed stars, a square in each, tip to tip,
//             octagon rings between; a second layer 0.77× turned 45°: lattice v3, louvre/blockout/ext-v2/lattice3/SPEC.md),
//             drawing itself on load from the centre out; as the scroll begins it opens past the camera and dissolves.
//   1.8–4.4 s the water: the horizon drawn from the middle out; mid-screen "A rain of light" letter by letter.
//   4.4–7.4 s the flight: a measured line from the Louvre to the terrace, a dot riding it, metres counting up.
//   7.4–12 s  the residence: an arc drawn on the ground in front of the building as the camera circles it.
//   all along an index of four beats on the right edge.
// Facts: 7,850 stars, eight layers, 180 m (louvreabudhabi.ae, About us · Architecture); 465 m dome → the home on show
// (box louvre/model views.json, content.ts HOME).
import { useEffect, useMemo, useRef } from 'react';
import s from './motion.module.css';

export type MotionApi = (t: number, hold: number, load: number) => void;
const V = { w: 1280, h: 720 };
const BEATS: [number, string][] = [[0, 'The dome'], [1.8, 'The water'], [4.4, 'The Grove'], [7.4, 'The residence']];
const LINE = 'A rain of light';
const DIST = 465;

const sm = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const win = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

// one four-pointed star: square side q, a 45° point on each side (tip height 1.207 q); outline + its square
function star(cx: number, cy: number, q: number, rot: number) {
 const h = q * 1.2071, c = q / 2, r = (rot * Math.PI) / 180, co = Math.cos(r), si = Math.sin(r);
 const P = (x: number, y: number) => `${(cx + x * co - y * si).toFixed(1)} ${(cy + x * si + y * co).toFixed(1)}`;
 const o = [[0, -(c + h)], [c, -c], [c + h, 0], [c, c], [0, c + h], [-c, c], [-(c + h), 0], [-c, -c]];
 const sq = [[-c, -c], [c, -c], [c, c], [-c, c]];
 return { out: 'M' + o.map(([x, y]) => P(x, y)).join('L') + 'Z', sq: 'M' + sq.map(([x, y]) => P(x, y)).join('L') + 'Z' };
}
function lattice(q: number, rot: number, cx: number, cy: number, reach: number) {
 const per = q * 3.4142, r = (rot * Math.PI) / 180, n = Math.ceil(reach / per) + 1, out: { out: string; sq: string; d: number }[] = [];
 for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
  const x = i * per, y = j * per, X = cx + x * Math.cos(r) - y * Math.sin(r), Y = cy + x * Math.sin(r) + y * Math.cos(r);
  if (X < -per || X > V.w + per || Y < -per || Y > V.h + per) continue;
  out.push({ ...star(X, Y, q, rot), d: Math.hypot(X - cx, Y - cy) / reach });
 }
 return out;
}

export default function IntroMotion({ api }: { api: React.MutableRefObject<MotionApi | null> }) {
 const cage = useRef<SVGGElement>(null), hz = useRef<SVGPathElement>(null), mid = useRef<HTMLDivElement>(null);
 const flLine = useRef<HTMLSpanElement>(null), flDot = useRef<HTMLSpanElement>(null);
 const flNum = useRef<HTMLSpanElement>(null), flBox = useRef<HTMLDivElement>(null);
 const ring = useRef<SVGPathElement>(null), ringDot = useRef<SVGCircleElement>(null), ringG = useRef<SVGGElement>(null);
 const idx = useRef<HTMLOListElement>(null);
 const L1 = useMemo(() => lattice(64, 0, V.w / 2, V.h / 2, 760), []);
 const L2 = useMemo(() => lattice(64 * 0.77, 45, V.w / 2, V.h / 2, 760), []);
 // the orbit (the residence stays mid-frame): the near half of a ring on the ground, left → under the building → right
 const R = { cx: 640, cy: 556, rx: 540, ry: 92 };
 // its points, evenly spaced along the length (an ellipse's angle is not its length): 240 steps, resampled by arc length
 const ARC = useMemo(() => {
  const raw: [number, number][] = []; for (let i = 0; i <= 2000; i++) { const th = Math.PI - (i / 2000) * Math.PI; raw.push([R.cx + R.rx * Math.cos(th), R.cy + R.ry * Math.sin(th)]); }
  const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const out: [number, number][] = []; let j = 0;
  for (let k = 0; k <= 240; k++) { const L = (k / 240) * cum[cum.length - 1]; while (j < cum.length - 2 && cum[j + 1] < L) j++; const u = (L - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]); out.push([raw[j][0] + (raw[j + 1][0] - raw[j][0]) * u, raw[j][1] + (raw[j + 1][1] - raw[j][1]) * u]); }
  return out;
 }, [R.cx, R.cy, R.rx, R.ry]);

 useEffect(() => {
  let lastN = -1, lastBeat = -1;
  api.current = (t, hold, load) => {
   const gone = hold > 0 ? 1 - sm(hold / .3) : 1;   // everything clears as the hero screen arrives
   // the cage: drawn on load (CSS), opened past the camera by the first scroll
   if (cage.current) {
    const o = (1 - sm(win(t, .15, 1.8))) * sm(load);
    cage.current.style.opacity = String(o);
    cage.current.style.transform = `scale(${1 + sm(win(t, 0, 1.9)) * .9})`;
    cage.current.style.display = o < .01 ? 'none' : '';
   }
   // the horizon, from the middle out, then fading as the flight starts
   if (hz.current) {
    const p = sm(win(t, 1.6, 2.7)), o = 1 - sm(win(t, 4.2, 5));
    hz.current.style.strokeDashoffset = String(1 - p); hz.current.style.opacity = String(p > 0 ? o * gone : 0);
   }
   // mid-screen line: letters arrive with the scroll, leave rising
   if (mid.current) {
    mid.current.style.setProperty('--p', String(win(t, 1.7, 3.1)));
    mid.current.style.setProperty('--q', String(sm(win(t, 3.7, 4.5))));
    mid.current.style.visibility = t > 1.6 && t < 4.6 ? 'visible' : 'hidden';
   }
   // the measured flight
   if (flLine.current && flDot.current && flBox.current && flNum.current) {
    const a = sm(win(t, 4.2, 4.8)) * (1 - sm(win(t, 7.1, 7.7))) * gone, p = win(t, 4.5, 7.2), e = sm(p);
    flBox.current.style.opacity = String(a); flBox.current.style.visibility = a > .005 ? 'visible' : 'hidden';
    flLine.current.style.transform = `scaleX(${sm(win(t, 4.2, 4.9))})`;
    flDot.current.style.left = `${(e * 100).toFixed(2)}%`;
    const n = Math.round(DIST * e); if (n !== lastN) { flNum.current.textContent = n.toLocaleString('en'); lastN = n; }
   }
   // the ring round the residence
   if (ring.current && ringDot.current && ringG.current) {
    const p = sm(win(t, 7.4, 11.8)), a = sm(win(t, 7.2, 7.8)) * (1 - sm(win(t, 12.2, 13.4))) * gone;
    ringG.current.style.opacity = String(a);
    // the arc is drawn as the polyline of its points up to p, and the dot sits on its last point: one tip, never apart
    const k = p * (ARC.length - 1), n = Math.floor(k), u = k - n, A = ARC[n], B = ARC[Math.min(ARC.length - 1, n + 1)];
    const tip: [number, number] = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
    ring.current.setAttribute('d', p > 0 ? 'M' + ARC.slice(0, n + 1).map(q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L') + `L${tip[0].toFixed(1)} ${tip[1].toFixed(1)}` : '');
    ringDot.current.setAttribute('cx', tip[0].toFixed(1)); ringDot.current.setAttribute('cy', tip[1].toFixed(1));
    ringDot.current.style.opacity = p > .002 && p < .998 ? '1' : '0';
   }
   // the index of beats
   if (idx.current) {
    let b = 0; BEATS.forEach(([a], i) => { if (t >= a) b = i; });
    idx.current.style.opacity = String(sm(load) * gone * (t > .05 ? 1 : .0));
    idx.current.style.setProperty('--fill', String(Math.min(1, t / 14)));
    if (b !== lastBeat) { idx.current.querySelectorAll('li').forEach((li, i) => li.toggleAttribute('data-on', i === b)); lastBeat = b; }
   }
  };
  return () => { api.current = null; };
 }, [api, ARC]);

 return <>
  <svg className={s.svg} viewBox={`0 0 ${V.w} ${V.h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
   <defs>
    <radialGradient id="mg-fade" cx="50%" cy="50%" r="62%"><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset=".55" stopColor="#fff" stopOpacity=".85" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
    <mask id="mg-mask"><rect width={V.w} height={V.h} fill="url(#mg-fade)" /></mask>
    <linearGradient id="mg-hz" x1="0" x2="1"><stop offset="0" stopColor="#E8B877" stopOpacity="0" /><stop offset=".5" stopColor="#FFE2B0" /><stop offset="1" stopColor="#E8B877" stopOpacity="0" /></linearGradient>
   </defs>
   <g ref={cage} className={s.cage} mask="url(#mg-mask)" style={{ transformOrigin: '640px 360px' }}>
    <g className={s.l2}>{L2.map((x, i) => <g key={i} style={{ '--d': x.d } as React.CSSProperties}><path d={x.out} pathLength={1} /><path d={x.sq} pathLength={1} className={s.sq} /></g>)}</g>
    <g className={s.l1}>{L1.map((x, i) => <g key={i} style={{ '--d': x.d } as React.CSSProperties}><path d={x.out} pathLength={1} /><path d={x.sq} pathLength={1} className={s.sq} /></g>)}</g>
   </g>
   <path ref={hz} className={s.hz} d={`M640 372H60M640 372H1220`} pathLength={1} stroke="url(#mg-hz)" />
   <g ref={ringG} className={s.ringG} style={{ opacity: 0 }}>
    <path ref={ring} className={s.ring} d="" />
    <circle ref={ringDot} className={s.dot} cx={R.cx - R.rx} cy={R.cy} r={4.5} />
   </g>
  </svg>

  <div ref={mid} className={s.mid} aria-hidden="true">
   <p className={s.midEye}>Louvre Abu Dhabi</p>
   <p className={s.midLine}>{LINE.split('').map((c, i) => <span key={i} style={{ '--i': i } as React.CSSProperties}>{c === ' ' ? ' ' : c}</span>)}</p>
   <p className={s.midSub}><span>7,850 stars</span><i /><span>eight layers</span><i /><span>180 m across</span></p>
  </div>

  <div ref={flBox} className={s.flBox} style={{ opacity: 0 }} aria-hidden="true">
   <span className={s.flA}>The Louvre</span>
   <span className={s.track}><span ref={flLine} className={s.flLine} /><span ref={flDot} className={s.flDot} />
    <span className={s.flMid}><b><span ref={flNum}>0</span> m</b><small>to the home&apos;s terrace</small></span></span>
   <span className={s.flB}>Your terrace</span>
  </div>

  <ol ref={idx} className={s.idx} aria-hidden="true" style={{ opacity: 0 }}>
   {BEATS.map(([, name], i) => <li key={name}><small>{['I', 'II', 'III', 'IV'][i]}</small><span>{name}</span></li>)}
  </ol>
 </>;
}
