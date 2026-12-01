// The site from above with its motion graphics (the head of the home selector). The picture: selector/ai/site-tilt.webp
// (2048 × 1152), a GPT Image 2.6 edit of a guide drawn from measured data, seen about 22° off vertical from the west. The
// generated picture does not keep the guide to the pixel, so everything marked on it was MEASURED ON THE PICTURE ITSELF
// (2026-11-30, gridded crops), in its pixels: the roofs, the pool, the roads. A new picture means measuring again.
// What is said, and where it comes from:
//   the homes in each part       content.ts HOME_TYPES (our count of the sheets' unit labels): 12 two-bed suites, 2 three-bed
//                                suites and 2 penthouses in the main block; 4 studios in the wing
//   what the wing holds          selector/building.json zones (sheets 103–106): parking (ground), spa & gym (first), the
//                                lounge (third); its roof terrace: selector/model.json (the wing's roof at 14.15 m)
//   the pool and the cabanas     sheet 103
//   the walk to the beach        (its first steps, from the block to the road, are drawn by eye) content.ts WALKS (OSRM foot profile on OpenStreetMap, 131 m, 2 min). The route runs along
//                                the south road to the coast road and down it out of the picture (map/geo.json walks); it
//                                is drawn here along those two roads as they are in the picture
import { MEDIA, WALKS } from './content';
import { I } from './Parts';
import s from './solaire.module.css';

const W = 2048, H = 1152;
// a frame with rounded corners through the measured corner points (r in the picture's pixels)
const round = (pts: [number, number][], r: number) => pts.map((p, k) => { const a = pts[(k + pts.length - 1) % pts.length], b = pts[(k + 1) % pts.length];
 const to = (q: [number, number]) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * r / d, p[1] + (q[1] - p[1]) * r / d].map(n => n.toFixed(1)).join(' '); };
 return `${k ? 'L' : 'M'}${to(a)}Q${p[0]} ${p[1]} ${to(b)}`; }).join('') + 'Z';
const ROOF = round([[1452, 346], [1618, 346], [1628, 754], [1454, 754]], 16), WING = round([[1718, 482], [1930, 482], [1930, 694], [1718, 694]], 16), POOL = round([[1399, 285], [1514, 285], [1514, 327], [1399, 327]], 6);
// from the block's south end across its garden to the south road, then as routed
const WALK = 'M1540 762L1536 800Q1532 872 1480 868L1425 862L1300 848L1175 840L900 838L640 838Q572 838 572 900L572 1160';
const GYM = 'M6 24h36M11 15v18M37 15v18M16 11v26M32 11v26', PARK = 'M10 6h28v36H10zM19 35V14h7a6.5 6.5 0 0 1 0 13h-7';
// the facilities on the roofs: [icon, name, x, y]
const MARKS: [string, string, number, number][] = [
 [I.bed, '12 two-bed suites', 1538, 412], [I.crown, '2 three-bed suites', 1539, 536], [I.terrace, '2 penthouses', 1540, 656],
 [I.terrace, 'Terrace', 1772, 514], [I.lounge, 'Lounge', 1876, 514], [I.studio, '4 studios', 1772, 582], [GYM, 'Spa & gym', 1876, 582], [PARK, 'Parking', 1824, 650]];
const at = (x: number, y: number) => ({ left: `${x / W * 100}%`, top: `${y / H * 100}%` });
const i = (k: number) => ({ '--i': k } as React.CSSProperties);
const beach = WALKS.find(w => w[0] === 'Paynes Bay Beach');

export default function SiteAerial() {
 return <div className={s.air}>
  <img src={`${MEDIA}/selector/ai/site-tilt.webp`} alt="Solaire Residence from above in late-morning light: the white main block and its studio wing in a garden with a pool, a road and a row of houses away from Paynes Bay Beach and the Caribbean Sea" loading="lazy" />
  <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
   {[ROOF, WING, POOL].map((p, k) => <g key={k} style={i(k)}><path className={s.airFill} data-pool={k === 2 || undefined} d={p} /><path className={s.airLine} d={p} pathLength={1} /></g>)}
   <path className={s.airWalk} d={WALK} pathLength={1} />
   <circle className={s.airDot} r="7"><animateMotion dur="7s" repeatCount="indefinite" path={WALK} /></circle>
  </svg>
  <p className={s.airTag} data-side="w" style={{ ...at(1385, 690), ...i(0) }}><b>The main block</b><i>16 homes on five floors</i></p>
  <p className={s.airTag} data-side="s" style={{ ...at(1824, 716), ...i(1) }}><b>The studio wing</b><i>4 studios · lounge · spa & gym</i></p>
  <p className={s.airTag} data-side="w" style={{ ...at(1399, 306), ...i(2) }}><b>Pool & cabanas</b></p>
  {MARKS.map(([icon, name, x, y], k) => <span key={name} className={s.airIcon} data-big={k < 3 || undefined} style={{ ...at(x, y), ...i(k) }} tabIndex={0} role="img" aria-label={name}><svg viewBox="0 0 48 48"><path d={icon} pathLength={1} /></svg><span>{name}</span></span>)}
  {beach && <p className={s.airTag} data-side="c" data-late style={at(250, 640)}><b>{beach[0]}</b><i>{beach[1]} min on foot</i></p>}
 </div>;
}
