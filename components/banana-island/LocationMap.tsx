'use client';
// 5 · Location: the pinned map story (engine: mapEngine.ts, after Solaire's). Banana Island close with the villa pinned,
// then Lagos with the drives. Sources: the pin from apartment.yaml (6.452009, 3.460847); water and main roads from
// OpenStreetMap (Overpass, 2026-12-03); drives OSRM demo server, free-flow (so "about"; Lagos traffic is slower).
// "A man-made island in the Lagos Lagoon": apartment.yaml web note (public fact). No paid APIs.
import { useEffect, useRef } from 'react';
import { MEDIA } from './content';
import { Edge, type Tone } from './Parts';
import { mountMap, type Cap } from './mapEngine';
import v from './villa.module.css';

type Geo = { drives: { id: string; name: string; min: number }[] };
const captions = (geo: Geo): Cap[] => [
 { at: [.25, 2.6], html: '<p data-s="eb">Ikoyi · Lagos</p><p data-s="big">On the Lagos Lagoon</p><span data-s="rule"></span><p data-s="line">Banana Island, a man-made island off Ikoyi. The villa’s garden ends at the water.</p>' },
 { at: [3.5, 6.4], html: `<p data-s="eb">From the villa · by car</p><p data-s="big">Lagos, close by</p><span data-s="rule"></span><ul data-s="rows">${geo.drives.map(d => `<li><b>about ${d.min} min</b><i>${d.name}</i></li>`).join('')}</ul><p data-s="note">Free-flow times on OpenStreetMap roads</p>` },
];

export default function LocationMap({ top }: { top: Tone }) {
 const root = useRef<HTMLElement>(null);
 useEffect(() => {
  const el = root.current; if (!el) return;
  let off: (() => void) | undefined, gone = false;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  fetch(`${MEDIA}/map/geo.json`).then(r => r.json()).then(geo => { if (!gone) off = mountMap(el, geo, captions(geo), still); }).catch(() => {});
  return () => { gone = true; off?.(); };
 }, []);
 const skip = () => { const el = root.current; if (el) scrollTo({ top: el.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: 'smooth' }); };
 return <section ref={root} id="location" className={v.map} aria-label="Location: Banana Island Villa on the Lagos Lagoon, and the drives to Ikoyi, Victoria Island, Lekki, Lagos Island and the airport">
  <Edge side="top" tone={top} />
  <div className={v.mapPin}>
   <svg data-m="svg" className={v.mapSvg} preserveAspectRatio="none" role="img" aria-label="Map of Banana Island and Lagos with the villa pinned" />
   <div data-m="labels" className={v.mapLabels} aria-hidden="true" />
   <div data-m="story" className={v.mapStory} />
   <p className={v.mapCredit}>Map data © OpenStreetMap contributors · routes OSRM</p>
   <button type="button" className={v.skip} onClick={skip}>Skip <span aria-hidden="true">↓</span></button>
   <span className={v.bar}><span data-m="bar" /></span>
  </div>
 </section>;
}
