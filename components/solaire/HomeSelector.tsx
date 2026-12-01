'use client';
// 4 · Choosing a home — "plate on paper" (2026-11-30; the earlier version put its controls on a dark aerial photograph and
// read as a foreign box). It now speaks the residence tour's and the map's language: on the page's paper, no frame.
//   the floors      plain rows on the left (number, name, how many homes, what the studio wing holds), like the map's list
//   the floor       on the right, alone: the chosen floor cut open and furnished, cut out along the building's own outline
//                   and washed pale; the home pointed at or chosen stands in full colour inside a brass outline
//   the home        its number, size and the way to open it, under the rows (it opens in the residence section below)
// Pictures: GPT Image 2.6 edits from guides drawn from measured data (pipeline/signature/locmap/solaire_topguides.py: the
// massing traced off the architects' sheets, the sheets' own linework), registered by selector/ai/frames.json in the
// selector's frame (metres, x east, y south). A floor whose picture is not made yet shows its plate and homes drawn in
// paper tones. Homes, areas and zones: selector/building.json (the sheets' area tables). Which homes are for sale is not
// known (TODO.sale in content.ts): nothing here says "available".
import { useEffect, useRef, useState } from 'react';
import { MEDIA } from './content';
import { Todo } from './Parts';
import type { Picked } from './ResidenceTour';
import s from './solaire.module.css';

type Home = { id: string; type: string; area: string; ft: string; d: string; at: [number, number] };
type Zone = { name: string; kind: string; d?: string; at: number[] };
type Floor = { n: number; name: string; level: number; area: string; plate: string; homes: Home[]; zones: Zone[]; check?: string };
type Data = { base: string; floors: Floor[]; ours: { floor: number; id: string } };
type Frame = { w: number; h: number; x0: number; y0: number; k: number };
const NAME = ['G', '1', '2', '3', '4'];
const PICTURE: Record<number, string> = { 2: 'floor-2.webp' };          // floors with their cut-open picture so far
const VB = '-5.5 -2.5 54 43.5';                                           // the building alone (plates span x −0.2…45.8, y −0.2…38.4 m)
const plural = (k: number, one: string) => `${k} ${one}${k === 1 ? '' : 's'}`;
// what the studio wing (east of x = 25 m) has on a floor: its studios, or else what it holds (building.json zones)
const wingLabel = (f: Floor) => {
 const k = f.homes.filter(h => h.at[0] >= 25).length; if (k) return plural(k, 'studio');
 const z = f.zones.find(z => z.at[0] >= 27 && z.kind !== 'plain') ?? f.zones.find(z => z.at[0] >= 27); return f.n === 4 || !z ? null : z.name.toLowerCase(); };
const rowLine = (f: Floor) => [plural(f.homes.filter(h => h.at[0] < 25).length, 'home'), wingLabel(f)].filter(Boolean).join(' · ');

// how the home looks as it flies down to the residence section: its piece of the floor's picture (CSS background, in per cent)
export type Look = { image?: string; size?: string; pos?: string };
const homeBox = (d: string) => { const n = d.match(/-?[\d.]+/g)!.map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
// onOpen: a home was chosen to open in the residence section below (from: where its outline is on screen, for the flight down)
export default function HomeSelector({ onOpen }: { onOpen: (h: Picked, from: DOMRect | null, look?: Look) => void }) {
 const [data, setData] = useState<Data | null>(null);
 const [frames, setFrames] = useState<Record<string, Frame>>({});
 const [floor, setFloor] = useState(2);
 const [hot, setHot] = useState<string | null>(null);
 const [picked, setPicked] = useState('2:301');
 const stage = useRef<HTMLDivElement>(null);
 useEffect(() => {
  let gone = false;
  Promise.all([fetch(`${MEDIA}/selector/building.json`).then(r => r.json()), fetch(`${MEDIA}/selector/ai/frames.json`).then(r => r.json()).catch(() => ({}))])
   .then(([b, f]) => { if (!gone) { setData(b); setFrames(f); } }).catch(() => {});
  return () => { gone = true; };
 }, []);
 if (!data) return <div className={s.pick} aria-busy="true" />;

 const F = data.floors[floor], pic = PICTURE[floor] && frames[`floor${floor}`] ? PICTURE[floor] : null;
 const chosen = F.homes.find(h => `${floor}:${h.id}` === picked) ?? null, home = F.homes.find(h => h.id === hot) ?? chosen;
 const isOurs = (h: Home) => floor === data.ours.floor && h.id === data.ours.id;
 const total = data.floors.reduce((n, f) => n + f.homes.length, 0);
 const open = (h: Home) => {
  setPicked(`${floor}:${h.id}`);
  const el = stage.current?.querySelector(`[data-home="${h.id}"]`);
  let look: Look = {};
  if (pic) { const f = frames[`floor${floor}`], W = f.w / f.k, H = f.h / f.k, [bx0, by0, bx1, by1] = homeBox(h.d), bw = bx1 - bx0, bh = by1 - by0;
   look = { image: `${MEDIA}/selector/ai/${pic}`, size: `${W / bw * 100}% ${H / bh * 100}%`, pos: `${(bx0 - f.x0) / (W - bw) * 100}% ${(by0 - f.y0) / (H - bh) * 100}%` }; }
  onOpen({ floor: F.n, id: h.id, type: h.type, area: h.area, ft: h.ft, d: h.d, plate: F.plate, others: F.homes.filter(x => x.id !== h.id).map(x => x.d), n: F.homes.length }, el ? el.getBoundingClientRect() : null, look);
 };
 const go = (n: number) => { setFloor(n); setHot(null); };

 return <div className={s.pick}>
  <div className={s.pickHead}>
   <div>
    <p className={s.eyebrow} data-reveal>Five floors · {total} homes</p>
    <h2 className={s.title} data-reveal style={{ '--i': 1 } as React.CSSProperties}>Choose a floor, then a home.</h2>
   </div>
   <p className={s.lede} data-reveal style={{ '--i': 2 } as React.CSSProperties}>Pick a floor, then a home on it: it opens below. Suite {data.ours.id} has its photographs; the others are in preparation.</p>
  </div>

  <div className={s.pickCols}>
   <div className={s.pickSide}>
    <ul className={s.pickRows} role="group" aria-label="Floors">
     {[4, 3, 2, 1, 0].map((n, i) => { const f = data.floors[n];
      return <li key={n} data-reveal style={{ '--i': i } as React.CSSProperties}><button type="button" data-on={n === floor || undefined} aria-pressed={n === floor} onClick={() => go(n)} aria-label={`${f.name}: ${rowLine(f)}`}>
       <b>{NAME[n]}</b><span><em>{f.name}</em><i>{rowLine(f)}</i></span><u aria-hidden="true" />
      </button></li>; })}
    </ul>
    <div className={s.pickHome} aria-live="polite" data-reveal style={{ '--i': 5 } as React.CSSProperties}>
     {home ? <div key={`${floor}${home.id}`}>
      <p className={s.eyebrow}>{home.type.includes('Studio') ? 'Studio' : 'Home'} · {F.name}{isOurs(home) && <em> · on show</em>}</p>
      <p className={s.pickId}>{home.id}</p>
      <p className={s.pickFacts}>{home.type} · {home.area} · {home.ft}</p>
      <button type="button" className={s.pickGo} onClick={() => open(home)}>{isOurs(home) ? 'Open the suite' : `Open ${home.id}`} <span aria-hidden="true">↓</span></button>
     </div> : <div key={`${floor}`}>
      <p className={s.eyebrow}>{F.name}</p>
      <p className={s.pickHint}>Choose a home on the floor.</p>
     </div>}
     {F.check && <p className={s.pickNote}><Todo>{F.check}</Todo></p>}
    </div>
   </div>

   <div className={s.pickStage} ref={stage} data-reveal="line">
    <svg viewBox={VB} role="group" aria-label={`${F.name} from above: ${plural(F.homes.length, 'home')}`}>
     <defs>
      {data.floors.map(f => <clipPath key={f.n} id={`pick-plate-${f.n}`}><path d={f.plate} /></clipPath>)}
      <filter id="pick-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.1" /></filter>
     </defs>
     {/* which way the sea is: the only note on the drawing */}
     <text className={s.pickSea} x="-3.6" y="19.1" transform="rotate(-90 -3.6 19.1)">Caribbean Sea</text>
     <g key={floor} className={s.pickFloor}>
      <path className={s.pickShadow} d={F.plate} filter="url(#pick-soft)" transform="translate(0 .9)" />
      <path className={s.pickPaper} d={F.plate} />
      {pic && (() => { const f = frames[`floor${floor}`]; return <image href={`${MEDIA}/selector/ai/${pic}`} x={f.x0} y={f.y0} width={f.w / f.k} height={f.h / f.k} preserveAspectRatio="none" clipPath={`url(#pick-plate-${floor})`} />; })()}
      {/* everything that is not a home (the walkways, the core) is washed pale; so is every home but the one in hand */}
      {pic && <path className={s.pickWash} data-on d={`${F.plate}${F.homes.map(h => h.d).join('')}`} fillRule="evenodd" />}
      {!pic && F.zones.filter(z => z.d && z.at[1] > 0).map(z => <path key={z.name} className={s.pickZone} d={z.d} />)}
      {F.homes.map(h => <path key={h.id} className={pic ? s.pickWash : s.pickCell} data-on={h !== home || undefined} d={h.d} />)}
      {!pic && F.zones.filter(z => z.at[1] > 0).map(z => <text key={z.name} className={s.pickZoneName} x={z.at[0]} y={z.at[1]} dy=".35em">{z.name}</text>)}
      <path className={s.pickEdge} d={F.plate} pathLength={1} />
      {F.homes.map(h => <path key={h.id} className={s.pickHit} d={h.d} data-home={h.id} data-on={h === chosen || undefined} data-hot={h === home || undefined} pathLength={1}
       tabIndex={0} role="button" aria-label={`${h.id}, ${h.type}, ${h.area}`} onPointerEnter={e => { if (e.pointerType === 'mouse') setHot(h.id); }} onPointerLeave={() => setHot(null)}
       onFocus={() => setHot(h.id)} onBlur={() => setHot(null)} onClick={() => open(h)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(h); } }} />)}
      {F.homes.map(h => <text key={h.id} className={s.pickNo} data-hot={h === home || undefined} x={h.at[0]} y={h.at[1]} dy=".35em">{h.id}</text>)}
     </g>
    </svg>
    {!pic && <p className={s.pickSoon}>The furnished view of this floor is in preparation</p>}
   </div>
  </div>
 </div>;
}
