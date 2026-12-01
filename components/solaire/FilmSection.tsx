'use client';
// The film section (under the opening), on the deep-sea band: the architects and the project's line on top, the
// building in figures (they appear quietly, never count up), the film in a brass-edged 16:9 frame with its chapters
// under it and a switch to the short cut, then two lists of four: what residents have, and the homes by type.
// Sources: content.ts (SHEETS). Lounge 105 m² (3rd-floor sheet), amenities 166 m² (1st-floor sheet), pool, cabana and
// pergolas (site plan, sheet 102). 20 homes = our count of the sheets' unit labels (content.ts FLOORS).
// Media contract: film/solaire-long.mp4 + .webp poster, film/solaire-short.mp4 + poster, film/chapters.json
// ({ long: [[seconds, name]…], short: [...] }). Missing → the designed empty frame.
import { useEffect, useRef, useState } from 'react';
import { BUILDING, FLOORS, HOME_TYPES, MEDIA, PROJECT } from './content';
import { Edge, I, Icon, Slot } from './Parts';
import s from './solaire.module.css';

const HOMES = FLOORS.reduce((n, f) => n + f.homes.length, 0);
const FACTS: [string, string][] = [[String(BUILDING.floors), 'Floors'], [String(HOMES), 'Homes'], [BUILDING.total, 'Total floor area'], [BUILDING.roof, 'Roof']];
const HAS: [string, string, string][] = [
 [I.pool, 'The pool', 'Among the palms · north-west end'],
 [I.pergola, 'Cabana & pergolas', 'Shade beside the water'],
 [I.lounge, 'Residents’ lounge', '105 m² · third floor'],
 [I.bell, 'Amenities', '166 m² · first floor'],
];
const TYPE_ICON = [I.bed, I.studio, I.terrace, I.crown];
type Chapters = { long?: [number, string][]; short?: [number, string][] };
const CUTS = { long: { src: 'film/solaire-long', label: 'The film' }, short: { src: 'film/solaire-short', label: 'The short cut' } } as const;
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

export default function FilmSection() {
 const video = useRef<HTMLVideoElement>(null);
 const [cut, setCut] = useState<'long' | 'short'>('long');
 const [has, setHas] = useState<Record<string, boolean>>({});
 const [chapters, setChapters] = useState<Chapters>({});
 const [now, setNow] = useState(-1);
 // which films exist yet: a HEAD request each (no media is fetched until the visitor plays)
 useEffect(() => {
  let gone = false;
  Object.entries(CUTS).forEach(([k, c]) => fetch(`${MEDIA}/${c.src}.mp4`, { method: 'HEAD' }).then(r => { if (!gone) setHas(h => ({ ...h, [k]: r.ok })); }).catch(() => {}));
  fetch(`${MEDIA}/film/chapters.json`).then(r => r.ok ? r.json() : {}).then(c => { if (!gone) setChapters(c); }).catch(() => {});
  return () => { gone = true; };
 }, []);
 useEffect(() => {
  const v = video.current; if (!v) return;
  const t = () => setNow(v.currentTime > 0 ? v.currentTime : -1);
  v.addEventListener('timeupdate', t); return () => v.removeEventListener('timeupdate', t);
 }, [cut, has]);
 const list = chapters[cut] ?? [];
 const at = list.reduce((k, [t], i) => (now >= t ? i : k), -1);
 const film = CUTS[cut];

 return <section id="film" className={`${s.deep} ${s.film}`} aria-label="The film">
  <Edge side="bottom" tone="deep" lift />
  <header className={s.head}>
   <p className={s.filmBy} data-reveal>{PROJECT.architects}</p>
   <i className={s.rule} data-reveal style={{ '--i': 1 } as React.CSSProperties} aria-hidden="true" />
   <h2 className={s.filmLine} data-reveal style={{ '--i': 2 } as React.CSSProperties}>Five floors on the west coast, open to the sea.</h2>
  </header>

  <dl className={s.filmFacts}>
   {FACTS.map(([v, k], i) => <div key={k} data-reveal style={{ '--i': i } as React.CSSProperties}><dd>{v}</dd><dt>{k}</dt></div>)}
  </dl>

  <div className={s.filmFrame} data-reveal="photo">
   {has[cut]
    ? <video key={cut} ref={video} src={`${MEDIA}/${film.src}.mp4`} poster={`${MEDIA}/${film.src}.webp`} controls playsInline preload="metadata" aria-label={film.label} />
    : <Slot name={film.label} file={`${film.src}.mp4 · ${film.src}.webp`} eyebrow="Film coming" />}
  </div>
  <ol className={s.chapters} aria-label="Chapters">
   {list.length ? list.map(([t, name], i) => <li key={name} data-reveal style={{ '--i': i, color: i === at ? '#F4EEE4' : undefined } as React.CSSProperties}>
    <button type="button" onClick={() => { const v = video.current; if (v) { v.currentTime = t; v.play().catch(() => {}); } }}><small>{mmss(t)}</small>{name}</button></li>)
    : ['Chapter', 'Chapter', 'Chapter', 'Chapter'].map((c, i) => <li key={i} data-reveal style={{ '--i': i, opacity: .5 } as React.CSSProperties}><small>0:00</small>{c} {i + 1} · from film/chapters.json</li>)}
  </ol>
  <p style={{ marginTop: 22 }}>
   <button type="button" className={s.cap} onClick={() => setCut(c => c === 'long' ? 'short' : 'long')} style={{ borderBottom: '1px solid var(--brass-l)', paddingBottom: 6, color: 'var(--pearl)' }}>
    {cut === 'long' ? 'Watch the short cut →' : '← Back to the full film'}
   </button>
  </p>

  <div className={s.panels}>
   <div>
    <p className={s.panelEye} data-reveal>For residents</p>
    <ul className={s.list}>{HAS.map(([d, k, c], i) => <li key={k} data-reveal style={{ '--i': i } as React.CSSProperties}><Icon d={d} /><span><b className={s.key}>{k}</b><i className={s.cap}>{c}</i></span></li>)}</ul>
   </div>
   <div>
    <p className={s.panelEye} data-reveal>The homes</p>
    <ul className={s.list}>{HOME_TYPES.map(([k, c], i) => <li key={k} data-reveal style={{ '--i': i } as React.CSSProperties}><Icon d={TYPE_ICON[i]} /><span><b className={s.key}>{k}</b><i className={s.cap}>{c}</i></span></li>)}</ul>
   </div>
  </div>
 </section>;
}
