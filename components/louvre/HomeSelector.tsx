'use client';
// 4 · Choosing a home on building R-15, in the language of the film's chapter V3 (admin 2026-12-07: "when you select a
// floor, the building opens up like on the video"). The building is V3's line-drawn axonometric (the same projection,
// sun-toned walls, ivory tops with a brass line), seen from the side at a fixed, calm angle:
//   at rest    R-15 whole, levels 4-6 called out on the right; pointing at a floor (on the building, its callout or its
//              row; keyboard focus too) previews it: the floors above lift a little off it, the rest of the building
//              recedes, its band turns gold, its top outline draws itself and its homes appear on it tinted by type
//              (admin 2026-12-08: "when I hover directly on building, I need to see floor selected in visually exciting
//              way"). The building is hit-tested on fixed bands, one per floor, drawn from the drawing at rest (not the
//              moving one), with a short hover-intent delay, so the preview never jitters between floors.
//   a floor    the floors above lift away and fade, the floors below go faint, the chosen storey settles to its plate and
//              the camera eases from 24° to 64° (never more than a 45° change, admin rule), the homes arrive tinted by
//              type as in V3 (studio, one bedroom, two bedrooms, two bedrooms + maid's) around the corridor and core
//   a home     pointing at one draws a gold outline and its label (number, type, home m², balcony m²); every home on the
//              open plate carries its unit number (admin 2026-12-08, reversing 12-06's "no unit numbers"; the ids in
//              building.json are AG03's own unit labels, each label lying inside its traced boundary, all 27 checked);
//              clicking opens it in the tour below. The home on show (level 6, 140.21 m²) stands in gold, as V3 ends.
// On a phone: tap a floor, tap a home (its label opens with the way down), tap it again or the label's button to open it.
// Data: selector/building.json, exported from V3's world by pipeline/signature/film/louvre/chapters/v3-architecture/
// export_selector.py (model.json + r15.json, AG03 levels 4-6). No libraries: one requestAnimationFrame loop while moving.
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MEDIA } from './content';
import type { Picked } from './ResidenceTour';
import s from './louvre.module.css';

type Solid = { id: string; k: string; z0: number; z1: number; r: number[] };
type Home = { id: string; lv: number; t: number; type: string; r: number[]; bal: number[][]; area: number; balm2: number; hero: boolean; d: string; balcony?: string | null };
type Building = { center: [number, number]; domeBearing: number; sun: number; plateZ: Record<string, number>; solids: Solid[]; homes: Home[];
 core: number[][]; other: Record<string, { name: string; r: number[][] }[]>; plan: { outline: string; core?: string; vb: string }; counts: number[] };

export const TYPE = ['Studio', 'One bedroom', 'Two bedrooms', "Two bedrooms + maid's"];
const WORD = ['', '', '', '', 'four', 'five', 'six'];
const LEVELS = [6, 5, 4] as const;
const VW = 1000, VH = 580;          // 12-08 admin: the selector much more compact (was 1000 × 800)
const TURN = -16;                 // bearing from R-15 toward the dome, turned 16°: the side V3 shows R-15 rising from
const PHI_REST = 24, PHI_OPEN = 64;   // 40° between the building and its plate (admin: no camera change over 45°)
const DUR = 1500, LIFT = 16;
const HOV = 460, HLIFT = 9;        // the hover preview: its time (ms) and how far the floors above lift off the floor (m)
const m2 = (v: number) => `${v.toFixed(1)} m²`;
const plural = (k: number, one: string) => `${k} ${one}${k === 1 ? '' : 's'}`;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const io = (x: number) => .5 - .5 * Math.cos(Math.PI * cl(x));
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const levelOf = (id: string) => { const m = /^R15-L(\d+)/.exec(id); return m ? +m[1] : /podium|deckpool/.test(id) ? 3 : 11; };
const f1 = (n: number) => Math.round(n * 10) / 10;
const centre = (r: number[]) => { let x = 0, y = 0; const n = r.length / 2; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; } return [x / n, y / n]; };
// the rectangle of the stage each view is framed into (viewBox units): at rest room is kept on the right for the callouts
const REST_BOX = [40, 70, 700, 560], OPEN_BOX = [40, 64, 960, 566];

export default function HomeSelector({ onOpen }: { onOpen: (h: Picked) => void }) {
 const [data, setData] = useState<Building | null | undefined>(undefined);
 const [lv, setLv] = useState<number | null>(null);          // the open floor (null: the building at rest)
 const [hotLv, setHotLv] = useState<number | null>(null);
 const [hot, setHot] = useState<string | null>(null);         // the home pointed at (mouse / keyboard)
 const [pin, setPin] = useState<string | null>(null);         // the home tapped once (touch)
 const [touch, setTouch] = useState(false);
 useEffect(() => {
  let gone = false;
  fetch(`${MEDIA}/selector/building.json`).then(r => r.ok ? r.json() : null).then(j => { if (!gone) setData(j); }).catch(() => { if (!gone) setData(null); });
  setTouch(matchMedia('(hover: none)').matches);
  return () => { gone = true; };
 }, []);

 // ---- the drawing: elements registered once, their geometry written by draw() (V3's render, cut to R-15)
 const els = useRef(new Map<string, Element>());
 const reg = (k: string) => (n: Element | null) => { if (n) els.current.set(k, n); else els.current.delete(k); };
 const prog = useRef<Record<number, number>>({ 4: 0, 5: 0, 6: 0 });   // 0 → 1 per floor, linear in time
 const hov = useRef<Record<number, number>>({ 4: 0, 5: 0, 6: 0 });    // the hover preview, 0 → 1 per floor
 const hotRef = useRef<number | null>(null); hotRef.current = hotLv;
 const aimT = useRef(0);
 const want = useRef<number | null>(null);
 const raf = useRef(0);
 const focus = pin ?? hot;
 const focusRef = useRef<string | null>(null); focusRef.current = focus;
 const ordered = useMemo(() => data ? data.solids.map(so => ({ so, L: levelOf(so.id) })) : [], [data]);
 const byLv = useMemo(() => { const m: Record<number, Home[]> = { 4: [], 5: [], 6: [] }; data?.homes.forEach(h => m[h.lv].push(h)); return m; }, [data]);

 const draw = useCallback(() => {
  if (!data) return;
  const E = els.current, svgW = (E.get('svg') as SVGSVGElement | undefined)?.getBoundingClientRect().width || VW, pxu = VW / svgW, U = { 4: io(prog.current[4]), 5: io(prog.current[5]), 6: io(prog.current[6]) } as Record<number, number>;
  const H = { 4: io(hov.current[4]), 5: io(hov.current[5]), 6: io(hov.current[6]) } as Record<number, number>, hs = H[4] + H[5] + H[6];
  const hlift = (L: number) => { let z = 0; for (const n of [4, 5, 6]) if (L > n) z += HLIFT * H[n]; return z; };
  const sum = U[4] + U[5] + U[6], k = sum > 1 ? 1 / sum : 1, w: Record<number, number> = { 4: U[4] * k, 5: U[5] * k, 6: U[6] * k }, rest = 1 - Math.min(1, sum);
  const A = (data.domeBearing + TURN) * Math.PI / 180, ph = (PHI_REST + (PHI_OPEN - PHI_REST) * Math.min(1, sum)) * Math.PI / 180;
  const vx = Math.sin(A), vy = -Math.cos(A), rx = Math.cos(A), ry = Math.sin(A), sp = Math.sin(ph), cp = Math.cos(ph);
  const [cx0, cy0] = data.center;
  const raw = (x: number, y: number, z: number) => { const dx = x - cx0, dy = y - cy0; return [dx * rx + dy * ry, -((dx * vx + dy * vy) * sp + z * cp)]; };
  // framing: each view's box of points fitted into its rectangle; blended (scale in log) by how open each floor is
  const fit = (pts: number[][], box: number[]) => {
   let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of pts) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
   const sc = Math.min((box[2] - box[0]) / (x1 - x0), (box[3] - box[1]) / (y1 - y0));
   return { ls: Math.log(sc), fx: (x0 + x1) / 2, fy: (y0 + y1) / 2, tx: (box[0] + box[2]) / 2, ty: (box[1] + box[3]) / 2 };
  };
  const views: { f: ReturnType<typeof fit>; w: number }[] = [];
  const all: number[][] = [];
  for (const { so } of ordered) for (let i = 0; i < so.r.length; i += 6) { all.push(raw(so.r[i], so.r[i + 1], so.z0)); all.push(raw(so.r[i], so.r[i + 1], so.z1)); }
  views.push({ f: fit(all, REST_BOX), w: rest });
  for (const L of [4, 5, 6]) if (w[L] > 0) {
   const st = data.solids.find(x => x.id === `R15-L${L}`)!, z = data.plateZ[L], pts: number[][] = [];
   for (let i = 0; i < st.r.length; i += 2) pts.push(raw(st.r[i], st.r[i + 1], z));
   for (const h of byLv[L]) for (let i = 0; i < h.r.length; i += 2) pts.push(raw(h.r[i], h.r[i + 1], z));
   views.push({ f: fit(pts, OPEN_BOX), w: w[L] });
  }
  let ls = 0, fx = 0, fy = 0, tx = 0, ty = 0, ws = 0;
  for (const v of views) { ls += v.f.ls * v.w; fx += v.f.fx * v.w; fy += v.f.fy * v.w; tx += v.f.tx * v.w; ty += v.f.ty * v.w; ws += v.w; }
  const sc = Math.exp(ls / ws); fx /= ws; fy /= ws; tx /= ws; ty /= ws;
  const P = (x: number, y: number, z: number) => { const q = raw(x, y, z); return [tx + sc * (q[0] - fx), ty + sc * (q[1] - fy)]; };
  const ring = (r: number[], z: number) => { let d = ''; for (let i = 0; i < r.length; i += 2) { const q = P(r[i], r[i + 1], z); d += (i ? 'L' : 'M') + f1(q[0]) + ' ' + f1(q[1]); } return d + 'Z'; };
  const sa = data.sun * Math.PI / 180, SUN = [Math.sin(sa), -Math.cos(sa)];

  ordered.forEach(({ so, L }, i) => {
   const g = E.get('s' + i) as SVGGElement | undefined; if (!g) return;
   let lift = 0, below = 0; for (const n of [4, 5, 6]) { if (L > n) lift += U[n]; else if (L < n) below += U[n]; }
   lift = Math.min(1, lift); below = Math.min(1, below);
   let z0 = so.z0, z1 = so.z1;
   if (L >= 4 && L <= 6) {
    const fl = U[L];
    if (so.k === 'storey') z1 = z0 + (so.z1 - so.z0) * (1 - fl) + .01; else z0 -= .5 * fl;
   }
   z0 += LIFT * lift * lift + hlift(L); z1 += LIFT * lift * lift + hlift(L);
   const op = (1 - lift) * (1 - .88 * below) * (1 - .55 * (hs - (L >= 4 && L <= 6 ? H[L] : 0)));
   if (op < .01) { g.style.display = 'none'; return; }
   g.style.display = ''; g.style.opacity = op < 1 ? op.toFixed(3) : '';
   const ws3 = ['', '', ''];
   if (z1 - z0 > .02) for (let a = 0; a < so.r.length; a += 2) {
    const b = (a + 2) % so.r.length, ex = so.r[b] - so.r[a], ey = so.r[b + 1] - so.r[a + 1], Ln = Math.hypot(ex, ey) || 1, nx = ey / Ln, ny = -ex / Ln;
    if (nx * vx + ny * vy >= 0) continue;
    const lit = nx * SUN[0] + ny * SUN[1], t = lit > .35 ? 0 : lit > -.35 ? 1 : 2;
    const p = [P(so.r[a], so.r[a + 1], z0), P(so.r[b], so.r[b + 1], z0), P(so.r[b], so.r[b + 1], z1), P(so.r[a], so.r[a + 1], z1)];
    ws3[t] += 'M' + p.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L') + 'Z';
   }
   for (let t = 0; t < 3; t++) g.children[t].setAttribute('d', ws3[t]);
   g.children[3].setAttribute('d', ring(so.r, z1));
  });

  // the plates: core and corridor, level 4's rooms, the homes tinted by type, the outline of the home pointed at
  for (const L of [4, 5, 6]) {
   const grp = E.get('p' + L) as SVGGElement | undefined; if (!grp) continue;
   // open: the plate settles as the storey shrinks to it; hover: the homes lie on the storey's top, under the lifted floors
   const st = data.solids.find(x => x.id === `R15-L${L}`)!, top = st.z0 + (st.z1 - st.z0) * (1 - U[L]);
   const op = Math.max(sm((U[L] - .4) / .6), H[L] * (1 - Math.min(1, sum)));
   const gl = E.get('hg' + L) as SVGPathElement | undefined;
   if (gl) { gl.setAttribute('d', H[L] > .01 ? ring(st.r, top + .05) : ''); gl.style.strokeDashoffset = (1 - H[L]).toFixed(3); }
   if (op < .01) { grp.style.display = 'none'; continue; }
   grp.style.display = ''; grp.style.opacity = op.toFixed(3); grp.style.pointerEvents = U[L] > .75 ? '' : 'none';
   const z = top + .03;
   data.core.forEach((r, j) => E.get(`c${L}-${j}`)?.setAttribute('d', ring(r, z)));
   (data.other[String(L)] ?? []).forEach((o, j) => E.get(`o${L}-${j}`)?.setAttribute('d', o.r.map(r => ring(r, z)).join('')));
   const ng = E.get('n' + L) as SVGGElement | undefined; if (ng) ng.style.opacity = sm((U[L] - .6) / .4).toFixed(3);
   for (const h of byLv[L]) {
    E.get('h' + h.id)?.setAttribute('d', ring(h.r, z + .01));
    const tx = E.get('t' + h.id); if (tx) { const c = centre(h.r), q = P(c[0], c[1], z + .02); tx.setAttribute('x', String(f1(q[0]))); tx.setAttribute('y', String(f1(q[1]))); }
    h.bal.forEach((b, j) => E.get(`b${h.id}-${j}`)?.setAttribute('d', ring(b, z + .02)));
   }
   const f = focusRef.current, fh = byLv[L].find(h => h.id === f);
   E.get('hl' + L)?.setAttribute('d', fh ? ring(fh.r, z + .03) : '');
  }
  // overlays: the label beside the home pointed at, the mark on the home on show, the floor callouts at rest
  const put = (k: string, q: number[] | null, op = 1) => { const el = E.get(k) as HTMLElement | undefined; if (!el) return;
   if (!q) { el.style.opacity = '0'; el.style.visibility = 'hidden'; return; }
   el.style.left = `${q[0] / VW * 100}%`; el.style.top = `${q[1] / VH * 100}%`; el.style.opacity = op.toFixed(3); el.style.visibility = op > .01 ? 'visible' : 'hidden'; };
  const f = focusRef.current, fh = data.homes.find(h => h.id === f);
  // the label sits just above the home (below it, when the home is at the top of the plate), never over it
  if (fh && U[fh.lv] > .75) {
   const z = data.plateZ[fh.lv]; let y0 = 1e9, y1 = -1e9, xs = 0, n = 0;
   for (let i = 0; i < fh.r.length; i += 2) { const q = P(fh.r[i], fh.r[i + 1], z); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); xs += q[0]; n++; }
   const el = E.get('lab') as HTMLElement | undefined, box = el?.firstElementChild?.getBoundingClientRect();
   const hw = ((box?.width || 220) / 2 + 6) * pxu, below = y0 - ((box?.height || 130) + 20) * pxu < 0;
   if (el) el.dataset.below = below ? '1' : '';
   put('lab', [cl(xs / n, hw, VW - hw), below ? y1 : y0]);
  } else put('lab', null);
  const hero = data.homes.find(h => h.hero)!; const hc = centre(hero.r);
  put('hero', P(hc[0], hc[1], data.plateZ[hero.lv]), sm((U[hero.lv] - .7) / .3) * (f === hero.id ? 0 : 1));
  // the floor callouts: a dot on the band's near corner, a line out to the right, the labels kept apart (a storey is only
  // ~4 m, so the three labels fan out around level five's)
  const right = REST_BOX[2] + 40, GAP = Math.max(58, 36 * pxu), o = sm((rest - .5) / .5), at: Record<number, number[]> = {}, at0: Record<number, number[]> = {};
  // the dot rides on the band (it lifts with the floors in a hover preview); the labels stay where they are at rest
  const near = (L: number, dz: number) => { const st = data.solids.find(x => x.id === `R15-L${L}`)!, zm = (st.z0 + st.z1) / 2 + dz; let best = [-1e9, 0];
   for (let i = 0; i < st.r.length; i += 2) { const q = P(st.r[i], st.r[i + 1], zm); if (q[0] > best[0]) best = q; } return best; };
  for (const L of [4, 5, 6]) { at0[L] = near(L, 0); at[L] = near(L, hlift(L)); }
  const ly: Record<number, number> = { 5: at0[5][1] }; ly[6] = Math.min(at0[6][1], ly[5] - GAP); ly[4] = Math.max(at0[4][1], ly[5] + GAP);
  for (const L of [4, 5, 6]) {
   const [bx, by] = at[L], kx = right - 70;
   E.get('ld' + L)?.setAttribute('d', o > .01 ? `M${f1(bx + 6)} ${f1(by)}H${f1(Math.max(bx + 20, kx - Math.abs(ly[L] - by) * .5))}L${f1(kx)} ${f1(ly[L])}H${right - 6}` : '');
   const dot = E.get('dt' + L); if (dot) { dot.setAttribute('cx', String(f1(bx))); dot.setAttribute('cy', String(f1(by))); }
   (E.get('lg' + L) as SVGGElement | undefined)?.style.setProperty('opacity', o.toFixed(3));
   put('cl' + L, [right, ly[L]], o);
  }
  // the hit bands, one per floor: its front walls from the middle of the slab under it to the middle of the slab over it
  // (level four reaches down onto the podium, level six up into level seven), always at rest, so they never move
  const zb = { 4: data.plateZ[4] - 1.6, 5: data.plateZ[5] - .15, 6: data.plateZ[6] - .15, 7: data.plateZ[6] + 3.78 + 1.6 } as Record<number, number>;
  for (const L of [4, 5, 6]) {
   const hz = E.get('hz' + L) as SVGPathElement | undefined; if (!hz) continue;
   if (sum > .15) { hz.style.display = 'none'; continue; }
   hz.style.display = '';
   const so = data.solids.find(x => x.id === `R15-L${L}`)!; let d = '';
   for (let a = 0; a < so.r.length; a += 2) {
    const b = (a + 2) % so.r.length, ex = so.r[b] - so.r[a], ey = so.r[b + 1] - so.r[a + 1], Ln = Math.hypot(ex, ey) || 1;
    if ((ey / Ln) * vx + (-ex / Ln) * vy >= 0) continue;
    const p = [P(so.r[a], so.r[a + 1], zb[L]), P(so.r[b], so.r[b + 1], zb[L]), P(so.r[b], so.r[b + 1], zb[L + 1]), P(so.r[a], so.r[a + 1], zb[L + 1])];
    d += 'M' + p.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L') + 'Z';
   }
   // and the way out to its callout, so the pointer can travel from the floor to its name without losing it
   const [bx, by] = at0[L], y0 = L === 6 ? ly[6] - GAP / 2 : (ly[L] + ly[L + 1]) / 2, y1 = L === 4 ? ly[4] + GAP / 2 : (ly[L] + ly[L - 1]) / 2;
   d += `M${f1(bx - 4)} ${f1(Math.min(y0, by - 6))}H${right}V${f1(Math.max(y1, by + 6))}H${f1(bx - 4)}Z`;
   hz.setAttribute('d', d);
  }
 }, [data, ordered, byLv]);

 // the loop: each floor's progress runs toward 1 (the open one) or 0, then the loop stops
 const run = useCallback(() => {
  cancelAnimationFrame(raf.current);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = performance.now();
  const tick = (now: number) => {
   const dt = Math.min(now - last, 60) / DUR; last = now; let moving = false;
   for (const L of [4, 5, 6]) {
    const tgt = want.current === L ? 1 : 0, p = prog.current[L];
    // a floor that is leaving goes at double speed, so a change of floor is one calm move, not two
    const np = reduce ? tgt : tgt > p ? Math.min(tgt, p + dt) : Math.max(tgt, p - dt * 2);
    prog.current[L] = np; if (np !== tgt) moving = true;
    // the hover preview: toward the floor pointed at (only with the building at rest), a little quicker on the way back
    const ht = hotRef.current === L && want.current === null ? 1 : 0, hp = hov.current[L], hd = dt * DUR / HOV;
    const nh = reduce ? ht : ht > hp ? Math.min(ht, hp + hd) : Math.max(ht, hp - hd * 1.3);
    hov.current[L] = nh; if (nh !== ht) moving = true;
   }
   draw();
   if (moving) raf.current = requestAnimationFrame(tick);
  };
  raf.current = requestAnimationFrame(tick);
 }, [draw]);
 useEffect(() => () => { cancelAnimationFrame(raf.current); clearTimeout(aimT.current); }, []);
 useEffect(() => { if (data) run(); }, [hotLv, data, run]);
 useEffect(() => { draw(); }, [draw, focus]);
 useEffect(() => {
  if (!data) return;
  const ro = new ResizeObserver(() => draw()); const svg = els.current.get('svg'); if (svg) ro.observe(svg);
  return () => ro.disconnect();
 }, [data, draw]);

 const choose = (n: number | null) => { clearTimeout(aimT.current); setLv(n); want.current = n; setHot(null); setPin(null); setHotLv(null); run(); };
 // hover intent: a floor is previewed after a short rest on it, and let go a little later, so crossing the building from
 // one floor to the next is one calm change, never a flicker; keyboard focus previews at once
 const aim = (n: number | null, now = false) => {
  clearTimeout(aimT.current);
  if (now) { setHotLv(n); return; }
  aimT.current = window.setTimeout(() => setHotLv(n), n === null ? 200 : hotRef.current === null ? 90 : 60);
 };
 const hoverIn = (n: number) => (e: React.PointerEvent) => { if (e.pointerType === 'mouse') aim(n); };
 const hoverOut = (e: React.PointerEvent) => { if (e.pointerType === 'mouse') aim(null); };
 const open = (h: Home) => {
  if (!data) return;
  onOpen({ level: h.lv, id: h.id, type: TYPE[h.t], area: m2(h.area), balcony: m2(h.balm2), d: h.d, balconyD: h.balcony ?? undefined, plate: data.plan.outline,
   core: data.plan.core, others: byLv[h.lv].filter(x => x.id !== h.id).map(x => x.d), vb: data.plan.vb, hero: h.hero });
 };
 const ptr = useRef('mouse');
 const tapHome = (h: Home) => {
  if (ptr.current !== 'mouse' && pin !== h.id) { setPin(h.id); return; }
  open(h);
 };
 const fh = data?.homes.find(h => h.id === focus);
 const level = lv ? byLv[lv] : null;
 const counts = (hs: Home[]) => [0, 1, 2, 3].map(t => hs.filter(h => h.t === t).length);

 return <div className={s.pick}>
  <header className={s.pickHead}>
   <div>
    <p className={s.eyebrow} data-reveal>Choose a home · Building R-15</p>
    <h2 className={s.title} data-reveal style={{ '--i': 1 } as React.CSSProperties}>Three floors, twenty-seven homes.</h2>
   </div>
   <p className={s.lede} data-reveal style={{ '--i': 2 } as React.CSSProperties}>Levels four to six, as Aldar registered them. Choose a floor and the building opens on it; every home on the floor can be pointed at. The home in the middle of the wing on level six, facing the Louvre, is on show, room by room.</p>
  </header>

  <div className={s.pickCols}>
   <div className={s.pickSide}>
    <ul className={s.pickRows} data-reveal aria-label="Floors">
     {LEVELS.map(n => { const hs = byLv[n] ?? [], st = hs.filter(h => h.t === 0).length;
      return <li key={n}><button type="button" data-on={n === lv || undefined} data-hot={n === hotLv || undefined} aria-pressed={n === lv}
       onPointerEnter={hoverIn(n)} onPointerLeave={hoverOut} onFocus={() => { if (!lv) aim(n, true); }} onBlur={() => aim(null, true)} onClick={() => choose(n)}>
       <b>{n}</b><span><em>Level {WORD[n]}</em><i>{data ? [plural(hs.length, 'home'), st ? plural(st, 'studio') : null, n === 4 ? 'amenities · lounge' : null].filter(Boolean).join(' · ') : '…'}</i></span><u />
      </button></li>; })}
    </ul>

    <div className={s.pickKey} aria-live="polite">
     <p className={s.eyebrow}>{lv ? `Level ${WORD[lv]} · ${plural(level!.length, 'home')}` : 'Levels four to six · four types'}</p>
     <ul>
      {(data ? counts(level ?? data.homes) : [0, 0, 0, 0]).map((c, t) => <li key={t} data-t={t}><b>{c}</b><i /><span>{TYPE[t]}</span></li>)}
     </ul>
     <p className={s.pickKeyHero}><i />The home on show · level six</p>
    </div>
   </div>

   <div className={s.stageWrap} data-reveal="photo">
    <div className={s.bstage} data-open={lv ? '' : undefined} data-hov={!lv && hotLv ? '' : undefined}>
     {data ? <>
      <svg ref={reg('svg')} viewBox={`0 0 ${VW} ${VH}`} role="group" aria-label={lv ? `Level ${WORD[lv]} of building R-15: choose a home` : 'Building R-15: choose a floor'}>
       <defs>
        <linearGradient id="lv-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F1DFB2" /><stop offset=".55" stopColor="#E2C98F" /><stop offset="1" stopColor="#C9AA6C" /></linearGradient>
        <pattern id="lv-hatch" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)"><rect width="6" height="6" fill="#FBF8F1" /><line x1="0" y1="0" x2="0" y2="6" stroke="#B4975C" strokeWidth="1" /></pattern>
       </defs>
       {ordered.map(({ so, L }, i) => <Fragment key={so.id}>
        <g ref={reg('s' + i)} className={s.so} data-k={so.k} data-hot={!lv && hotLv === L && L >= 4 && L <= 6 || undefined}>
         <path /><path /><path /><path />
        </g>
        {so.k === 'storey' && L >= 4 && L <= 6 && <g ref={reg('p' + L)} className={s.plate} style={{ display: 'none' }}>
         {data.core.map((_, j) => <path key={j} ref={reg(`c${L}-${j}`)} className={s.plCore} />)}
         {(data.other[String(L)] ?? []).map((o, j) => <path key={j} ref={reg(`o${L}-${j}`)} className={s.plOther} fillRule="evenodd" />)}
         {byLv[L].map(h => <g key={h.id} className={s.plHome} data-t={h.t} data-hero={h.hero || undefined} data-on={h.id === focus || undefined}>
          <path ref={reg('h' + h.id)} className={s.plUnit} role="button" tabIndex={lv === L ? 0 : -1}
           aria-label={`${h.id}, ${TYPE[h.t]}, ${m2(h.area)}, balcony ${m2(h.balm2)}${h.hero ? ', the home on show' : ''}`}
           onPointerEnter={e => { if (e.pointerType === 'mouse') setHot(h.id); }} onPointerLeave={e => { if (e.pointerType === 'mouse') setHot(null); }}
           onPointerDown={e => { ptr.current = e.pointerType; }} onClick={() => tapHome(h)}
           onFocus={() => setHot(h.id)} onBlur={() => setHot(null)}
           onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(h); } }} />
          {h.bal.map((_, j) => <path key={j} ref={reg(`b${h.id}-${j}`)} className={s.plBalc} />)}
         </g>)}
         <path ref={reg('hl' + L)} className={s.plHot} />
         <g ref={reg('n' + L)} className={s.plNums} aria-hidden>{byLv[L].filter(h => !h.hero).map(h => <text key={h.id} ref={reg('t' + h.id)} textAnchor="middle" dominantBaseline="central">{h.id}</text>)}</g>
         <path ref={reg('hg' + L)} className={s.plGlow} pathLength={1} />
        </g>}
       </Fragment>)}
       {[4, 5, 6].map(L => <g key={L} ref={reg('lg' + L)} className={s.callLine} data-hot={!lv && hotLv === L || undefined}>
        <path ref={reg('ld' + L)} /><circle ref={reg('dt' + L)} r="4" />
       </g>)}
       {/* the hit bands over everything (transparent): pointing, clicking */}
       {!lv && [4, 5, 6].map(L => <path key={L} ref={reg('hz' + L)} className={s.hz} aria-hidden onPointerEnter={hoverIn(L)} onPointerLeave={hoverOut} onClick={() => choose(L)} />)}
      </svg>

      {[4, 5, 6].map(L => <button key={L} type="button" ref={reg('cl' + L)} className={s.call} data-hot={!lv && hotLv === L || undefined} tabIndex={lv ? -1 : 0}
       onPointerEnter={hoverIn(L)} onPointerLeave={hoverOut} onFocus={() => aim(L, true)} onBlur={() => aim(null, true)} onClick={() => choose(L)}>
       <b>Level {WORD[L]}</b><i>{plural(byLv[L].length, 'home')}</i>
      </button>)}
      <div ref={reg('hero')} className={s.showTag} aria-hidden><span>On show · {data.homes.find(h => h.hero)?.id}</span></div>
      <div ref={reg('lab')} className={s.homeTag} data-pin={pin ? '' : undefined}>
       {fh && <div key={fh.id}>
        <p className={s.eyebrow}>Level {WORD[fh.lv]} · {fh.id}{fh.hero && <em> · on show</em>}</p>
        <p className={s.homeTagType}>{TYPE[fh.t]}</p>
        <dl><div><dt>Home</dt><dd>{m2(fh.area)}</dd></div><div><dt>Balcony</dt><dd>{m2(fh.balm2)}</dd></div></dl>
        {pin ? <button type="button" className={s.pickGo} onClick={() => open(fh)}>{fh.hero ? 'See it room by room ↓' : 'Open it below ↓'}</button>
         : <p className={s.homeTagGo}>{fh.hero ? 'Click: room by room, below' : 'Click: it opens below'}</p>}
       </div>}
      </div>
      {lv && <button type="button" className={s.backUp} onClick={() => choose(null)}>↑ The whole building</button>}
     </> : <div className={s.plWait}><p className={s.eyebrow}>Building R-15</p><p className={s.slotName}>{data === null ? 'The floors are being drawn' : ''}</p></div>}
    </div>
    {/* on a phone the tapped home's label sits here, under the drawing, instead of over it */}
    {pin && fh ? <div className={s.homeCard} key={fh.id}>
     <div><p className={s.eyebrow}>Level {WORD[fh.lv]} · {fh.id}{fh.hero && <em> · on show</em>}</p><p className={s.homeTagType}>{TYPE[fh.t]}</p></div>
     <dl><div><dt>Home</dt><dd>{m2(fh.area)}</dd></div><div><dt>Balcony</dt><dd>{m2(fh.balm2)}</dd></div></dl>
     <button type="button" className={s.pickGo} onClick={() => open(fh)}>{fh.hero ? 'See it room by room ↓' : 'Open it below ↓'}</button>
    </div> : null}
   </div>
  </div>
  {/* the join to the tour below: a gold hairline across the shared width */}
  <p className={s.pickJoin}>{lv ? (touch ? 'Tap a home to read it, tap again: it opens below' : 'Point at a home to read it; click it, and it opens below') : 'Choose a floor, then a home: it opens below'} ↓</p>
 </div>;
}
