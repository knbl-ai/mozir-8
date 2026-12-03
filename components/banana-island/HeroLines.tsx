'use client';
// Architectural lines over the hero's END frame (admin 12-03: "lines which highlight some lines on the building … here I want
// them at the end"). After Solaire's Opening (.lines / .ln: an SVG over the canvas with the frame's own viewBox and
// preserveAspectRatio="xMidYMid slice" = exactly the canvas' object-fit: cover crop on every screen; non-scaling thin
// strokes with a glow; a bright tip riding the line being drawn; the picture veiled) and Oystra's "Line" (stroke-dashoffset).
// Admin 12-03 (Solaire screencast): warm GOLD lines like LED strips, a white-gold spark at the head of each line, the
// picture dimmed ~20 % while they draw; no corner marks.
// Input: an SVG of 1920 × 1080 polylines / paths / lines, each with data-order (1, 2, …): src (intro/hero-end-lines.svg,
// from x910/route/guides/SC1/hero-end-lines.svg). Drawing: as the stage's scroll goes from `from` to `to` (share of the
// pinned scroll), the groups draw in data-order, each over its own overlapping stretch. Scrolling back reverses it; past
// `to` everything stays drawn, as quiet light lines, while the frame holds.
import { useEffect, useRef } from 'react';
import v from './villa.module.css';

const NS = 'http://www.w3.org/2000/svg';
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

type Item = { order: number; el: SVGPathElement; len: number; tip: SVGCircleElement };

export default function HeroLines({ stage, src, from = .85, to = 1, size = [1920, 1080], avoid, hold }: { stage: React.RefObject<HTMLElement | null>; src: string; from?: number; to?: number; size?: [number, number]; avoid?: string; hold?: () => number }) {
 const svg = useRef<SVGSVGElement>(null);
 const dim = useRef<HTMLDivElement>(null);
 useEffect(() => {
  const host = stage.current, g = svg.current; if (!host || !g) return;
  let items: Item[] = [], live = true, raf = 0, lineGroup: SVGGElement | null = null, holes: SVGGElement | null = null, holeKey = '';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  fetch(src).then(r => r.ok ? r.text() : '').then(txt => {
   if (!txt || !live) return;
   const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
   const shapes = [...doc.querySelectorAll('polyline,polygon,path,line')];
   g.replaceChildren();
   // a soft mask keeps the lines out from under the end set's text and buttons (`avoid`: their selector)
   const defs = document.createElementNS(NS, 'defs');
   defs.innerHTML = `<filter id="hl-feather" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter><mask id="hl-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${size[0]}" height="${size[1]}"><rect x="0" y="0" width="${size[0]}" height="${size[1]}" fill="#fff"/><g data-holes filter="url(#hl-feather)"></g></mask>`;
   g.appendChild(defs);
   lineGroup = document.createElementNS(NS, 'g') as SVGGElement; lineGroup.setAttribute('mask', 'url(#hl-mask)'); g.appendChild(lineGroup);
   holes = defs.querySelector('[data-holes]') as SVGGElement;
   items = shapes.map(s => {
    const el = document.createElementNS(NS, 'path') as SVGPathElement;
    let d = s.getAttribute('d') ?? '', pts: number[][] = [];
    if (s.tagName === 'line') pts = [[+s.getAttribute('x1')!, +s.getAttribute('y1')!], [+s.getAttribute('x2')!, +s.getAttribute('y2')!]];
    else if (s.tagName !== 'path') pts = (s.getAttribute('points') ?? '').trim().split(/[\s,]+/).map(Number).reduce<number[][]>((a, n, i) => (i % 2 ? a[a.length - 1].push(n) : a.push([n]), a), []);
    if (pts.length) d = 'M' + pts.map(p => p.join(' ')).join('L') + (s.tagName === 'polygon' ? 'Z' : '');
    el.setAttribute('d', d); el.setAttribute('class', v.ln); lineGroup!.appendChild(el);
    // the spark at the head of the line while it draws (Solaire .tip)
    const tip = document.createElementNS(NS, 'circle'); tip.setAttribute('r', '6'); tip.setAttribute('class', v.lnTip); lineGroup!.appendChild(tip);
    return { order: +(s.getAttribute('data-order') ?? 1), el, len: el.getTotalLength(), tip };
   });
   tick();
  }).catch(() => {});
  // the stage's share of scroll, as Hero.tsx reads it (the curved bottom edge excluded)
  const share = () => { const r = host.getBoundingClientRect(), eh = host.querySelector<SVGElement>(':scope > svg[data-side="bottom"]')?.getBoundingClientRect().height ?? 0; return clamp(-r.top / Math.max(1, r.height - innerHeight - eh - (hold?.() ?? 0))); };
  let shown = -1;
  const tick = () => {
   if (!live || !items.length) return;
   const p = share(), q = still ? (p >= from ? 1 : 0) : clamp((p - from) / (to - from));
   if (Math.abs(q - shown) > .0005) {
    shown = q;
    const orders = [...new Set(items.map(i => i.order))].sort((a, b) => a - b), n = orders.length;
    items.forEach(it => {
     // each order group gets its stretch of q, overlapping the next by half
     const k = orders.indexOf(it.order), span = 1 / (n * .5 + .5), a = k * span * .5, pr = ease((q - a) / span);
     it.el.style.strokeDasharray = `${it.len}`; it.el.style.strokeDashoffset = `${it.len * (1 - pr)}`; it.el.style.opacity = pr > 0 ? '1' : '0';
     if (pr > 0 && pr < .999) { try { const pt = it.el.getPointAtLength(it.len * pr); it.tip.setAttribute('cx', String(pt.x)); it.tip.setAttribute('cy', String(pt.y)); } catch { /* */ } it.tip.style.opacity = '1'; }
     else it.tip.style.opacity = '0';
    });
    // the picture dims while the lines draw, so they glow (Solaire's veil), and settles a little lighter once they are drawn
    if (dim.current) dim.current.style.opacity = String(q <= 0 ? 0 : q < 1 ? .22 * Math.min(1, q * 4) : .16);
   }
   // the holes follow the avoided elements (screen → the svg's frame units)
   if (avoid && holes) {
    const m = g.getScreenCTM()?.inverse(), els = [...host.querySelectorAll<HTMLElement>(avoid)];
    if (m) {
     const rs = els.map(e => e.getBoundingClientRect()).filter(r => r.width > 0), pad = 18;
     const key = rs.map(r => `${r.left|0},${r.top|0},${r.width|0},${r.height|0}`).join(';');
     if (key !== holeKey) { holeKey = key; holes.replaceChildren(...rs.map(r => {
      const a = new DOMPoint(r.left - pad, r.top - pad).matrixTransform(m), b = new DOMPoint(r.right + pad, r.bottom + pad).matrixTransform(m);
      const h = document.createElementNS(NS, 'rect'); h.setAttribute('x', String(a.x)); h.setAttribute('y', String(a.y)); h.setAttribute('width', String(b.x - a.x)); h.setAttribute('height', String(b.y - a.y)); h.setAttribute('rx', '24'); h.setAttribute('fill', '#000'); return h; })); }
    }
   }
   raf = requestAnimationFrame(tick);
  };
  return () => { live = false; cancelAnimationFrame(raf); };
 }, [stage, src, from, to, avoid, hold, size[0], size[1]]); // eslint-disable-line react-hooks/exhaustive-deps
 return <><div ref={dim} className={v.heroDim} aria-hidden="true" /><svg ref={svg} className={v.heroLines} viewBox={`0 0 ${size[0]} ${size[1]}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" /></>;
}
