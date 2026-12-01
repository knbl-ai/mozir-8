'use client';
// 6 · Location: the pinned map story (engine: mapEngine.ts). Barbados with Solaire and its places at once, then the view
// draws back over the Atlantic to the far airports. Sources of what it says:
//   St. James is the parish (the address, sheet 101); the west coast faces the Caribbean Sea.
//   Drives: OSRM driving routes on OpenStreetMap (router.project-osrm.org, 2026-11-29), free-flow, so "about".
//   Paynes Bay Beach on foot: poi.json (OSRM foot profile, 2026-11-12).
//   Flight times from Grantley Adams (BGI): estimated from the great-circle distance (~780 km/h + 30 min, to the half hour),
//   pipeline/signature/locmap/solaire_world.py — no schedule source, so "about".
//   Land: OpenStreetMap (the island), Natural Earth (the world).
import { useEffect, useRef } from 'react';
import { MEDIA, PROJECT } from './content';
import { Edge } from './Parts';
import { mountMap, type Cap } from './mapEngine';
import s from './solaire.module.css';

type World = { drives: { name: string; min: number }[]; airports: { code: string; name: string; km: number; h: number }[] };

function captions(world: World, beachMin: number): Cap[] {
 const drive = world.drives.map(d => `<li><b>${d.min} min</b><i>${d.name} · by car</i></li>`).join('');
 const fly = world.airports.slice(1).map(a => `<li><b>about ${Math.floor(a.h)}${a.h % 1 ? '½' : ''} h</b><i>${a.name}</i></li>`).join('');
 return [
  { at: [.3, 2.8], html: `<p data-s="eb">Barbados · St. James</p><p data-s="big">${PROJECT.name}</p><ul data-s="rows"><li><b>${beachMin} min</b><i>Paynes Bay Beach · on foot</i></li>${drive}</ul><p data-s="note">Drive times about, on OpenStreetMap roads</p>` },
  { at: [3.7, 6.6], html: `<p data-s="eb">From Grantley Adams International · BGI</p><p data-s="big">Across the Atlantic</p><ul data-s="rows">${fly}</ul><p data-s="note">Flight times estimated from the distance</p>` },
 ];
}

export default function LocationMap() {
 const root = useRef<HTMLElement>(null);
 useEffect(() => {
  const el = root.current; if (!el) return;
  let off: (() => void) | undefined, gone = false;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  Promise.all([fetch(`${MEDIA}/map/geo.json`).then(r => r.json()), fetch(`${MEDIA}/map/world.json`).then(r => r.json())]).then(([geo, world]) => {
   const beach = (geo.walks || []).find((w: { kind: string }) => w.kind === 'beach');
   if (!gone) off = mountMap(el, geo, world, captions(world, beach?.min ?? 2), still);
  }).catch(() => { /* the section stays an empty sea */ });
  return () => { gone = true; off?.(); };
 }, []);
 const skip = () => { const el = root.current; if (el) scrollTo({ top: el.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: 'smooth' }); };
 return <section ref={root} id="location" className={s.map} aria-label="Location: Solaire Residence on the west coast of Barbados, its drives across the island, and the distances to Miami, New York, São Paulo and London">
  <Edge side="top" tone="ivory" />
  <div className={s.mapPin}>
   <svg data-m="svg" className={s.mapSvg} preserveAspectRatio="none" role="img" aria-label="Map of Barbados with Solaire Residence on the west coast and the drives to Holetown, Bridgetown, Speightstown and the airport, then the Atlantic with lines from Barbados to Miami, New York, São Paulo and London" />
   <div data-m="labels" className={s.mapLabels} aria-hidden="true" />
   <div data-m="story" className={s.mapStory} />
   <p className={s.mapCredit}>Map data © OpenStreetMap contributors · Natural Earth</p>
   <button type="button" className={s.skip} onClick={skip}>Skip <span aria-hidden="true">↓</span></button>
   <span className={s.bar}><span data-m="bar" /></span>
  </div>
 </section>;
}
