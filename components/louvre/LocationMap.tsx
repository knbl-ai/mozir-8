'use client';
// 5 · Location: the pinned map story (engine: mapEngine.ts, styling: map.module.css). Three movements: the Cultural
// District close, then Abu Dhabi by car (no Dubai, no world view: admin 2026-12-07). Sources of what it says:
//   The district: Aldar brochure p.10–11 — the Cultural District is home to the Zayed National Museum, the Guggenheim
//     Abu Dhabi and the Louvre Abu Dhabi; Mamsha al Saadiyat has a 1.4 km white sandy beach. teamLab Phenomena and the
//     Abrahamic Family House: OpenStreetMap (tourism=museum, way 1389945173; landuse=religious, way 1019914870).
//     "Four museums" = the Louvre, the Zayed National Museum, the Guggenheim and teamLab Phenomena.
//   District minutes: OSRM on OpenStreetMap roads from the residences' pin (geo.json), driving router.project-osrm.org,
//     on foot routing.openstreetmap.de (to the Louvre's entrance), 2026-12-06; free-flow.
//   The residences' position is inferred (west edge of the Saadiyat Grove plot, facing the Louvre; geo.json note).
//   City drives: Aldar brochure p.9 — the Corniche 20 min, Yas Island 15 min, Zayed International Airport 20 min,
//     Dubai 70 min (admin: the brochure's times where it gives them). Sheikh Zayed Grand Mosque: our OSRM time, "about".
//     Roads drawn: OSRM routes (louvre_world.py).
//   Flight times from Zayed International (AUH): estimated from the great-circle distance (~780 km/h + 30 min, to the
//     half hour), pipeline/signature/locmap/louvre_world.py — no schedule source, so "about".
//   Land: OpenStreetMap (the coast from Abu Dhabi to Dubai), Natural Earth (the world).
import { useEffect, useRef } from 'react';
import { MEDIA } from './content';
import { Edge } from './Parts';
import { mountMap, type Cap, type Copy } from './mapEngine';
import s from './louvre.module.css';
import m from './map.module.css';

type Geo = { places: { id: string; name: string; car: { min: number }; foot?: { min: number } }[] };
type World = { drives: { id: string; name: string; min: number; about: boolean }[]; airports: { code: string; name: string; km: number; h: number }[] };

const COPY: Copy = {
 home: ['Louvre Abu Dhabi', 'Residences', 'Saadiyat Grove'],
 extra: { mamsha: '1.4 km of white sand' },            // brochure p.10–11
 side: { louvre: 'l', guggenheim: 'l', mamsha: 't', znm: 'r', abrahamic: 'r', teamlab: 'l',
  corniche: 'l', mosque: 'r', yas: 't', airport: 'r', dubai: 't', AUH: 'b', LHR: 't', CDG: 'l', SVO: 'r', RUH: 'l', BOM: 'r' },
 sidePhone: { louvre: 'l', guggenheim: 't', mamsha: 't', znm: 'r', abrahamic: 'r', teamlab: 'l',
  corniche: 'r', mosque: 'b', yas: 't', airport: 'r', dubai: 't', LHR: 't', CDG: 'l', SVO: 'r', RUH: 'l', BOM: 'b', AUH: 'bl' },
 // on a phone the labels carry names only (the times are in the caption's rows), short where the full name is long
 short: { louvre: 'Louvre', znm: 'Zayed National', guggenheim: 'Guggenheim', teamlab: 'teamLab', abrahamic: 'Abrahamic House',
  mamsha: 'Mamsha beach', corniche: 'Corniche', mosque: 'Grand Mosque', airport: 'Airport', yas: 'Yas Island' },
 off: { yas: 48 },                                     // Yas's label above the road the drive comes in on
 abuDhabi: 'Abu Dhabi',
};

const T_END = 5.6;    // past the story's end (mapEngine T = 5.3): the last caption stays

function captions(geo: Geo, world: World): Cap[] {
 // the district's rows show on a phone only (on a desktop the map's labels carry the minutes)
 const near = geo.places.map(p => p.foot ? `<li><b>${p.foot.min} min</b><i>${p.name} · on foot</i></li>` : `<li><b>${p.car.min} min</b><i>${p.name} · by car</i></li>`).join('');
 const drive = world.drives.filter(d => d.id !== 'dubai').map(d => `<li><b>${d.about ? 'about ' : ''}${d.min} min</b><i>${d.name} · by car</i></li>`).join('');
 return [
  { at: [.3, 2.75], html: `<p data-s="eb">Saadiyat · the Cultural District</p><p data-s="big">Four museums within minutes</p><p data-s="line" class="${m.wide}">The Louvre, the Zayed National Museum, the Guggenheim and teamLab Phenomena, the Abrahamic Family House beside them, and Mamsha’s white sand along the shore.</p><ul data-s="rows" class="${m.phone}">${near}</ul><p data-s="note">Minutes on OpenStreetMap roads</p>` },
  { at: [3.3, T_END], html: `<p data-s="eb">Abu Dhabi · by car</p><p data-s="big">The capital, close by</p><ul data-s="rows">${drive}</ul><p data-s="note">Times as the developer gives them · the mosque on OpenStreetMap roads</p>` },
 ];
}

export default function LocationMap() {
 const root = useRef<HTMLElement>(null);
 useEffect(() => {
  const el = root.current; if (!el) return;
  let off: (() => void) | undefined, gone = false;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  Promise.all([fetch(`${MEDIA}/map/geo.json`).then(r => r.json()), fetch(`${MEDIA}/map/world.json`).then(r => r.json())]).then(([geo, world]) => {
   if (!gone) off = mountMap(el, geo, world, captions(geo, world), COPY, still);
  }).catch(() => { /* the section stays an empty ground */ });
  return () => { gone = true; off?.(); };
 }, []);
 const skip = () => { const el = root.current; if (el) scrollTo({ top: el.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: 'smooth' }); };
 return <section ref={root} id="location" className={`${s.map} ${m.root}`} aria-label="Location: Louvre Abu Dhabi Residences in the Cultural District of Saadiyat Island, the drives across Abu Dhabi and to Dubai, and the flight times to London, Paris, Moscow, Riyadh and Mumbai">
  <Edge side="top" tone="ivory" />
  <div className={`${s.mapPin} ${m.pin}`}>
   <svg data-m="svg" className={`${s.mapSvg} ${m.svg}`} preserveAspectRatio="none" role="img" aria-label="Map of Saadiyat's Cultural District with the residences, the Louvre Abu Dhabi, the Zayed National Museum, the Guggenheim Abu Dhabi, teamLab Phenomena, the Abrahamic Family House and Mamsha beach; then Abu Dhabi with the drives to the Corniche, the Grand Mosque, Yas Island, the airport and Dubai; then the lines from Zayed International to London, Paris, Moscow, Riyadh and Mumbai" />
   <div data-m="labels" className={`${s.mapLabels} ${m.labels}`} aria-hidden="true" />
   <div data-m="story" className={`${s.mapStory} ${m.story}`} />
   <p className={`${s.mapCredit} ${m.credit}`}>Map data © OpenStreetMap contributors · Natural Earth · routes OSRM</p>
   <button type="button" className={s.skip} onClick={skip}>Skip <span aria-hidden="true">↓</span></button>
   <span className={s.bar}><span data-m="bar" /></span>
  </div>
 </section>;
}
