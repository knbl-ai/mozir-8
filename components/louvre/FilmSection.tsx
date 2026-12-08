'use client';
// 2 · The film section (under the intro), on the night band: the partnership and the project's line on top, four facts
// (they appear quietly, never count up), the film in a gold-edged 16:9 frame with its chapters under it, then two lists of
// four: what residents have, and the homes by type. Sources: content.ts (BROCHURE, AG03).
// Media contract: film/louvre.mp4 + film/louvre.webp poster, film/chapters.json ({ long: [[seconds, name]…] }).
// Missing → the designed empty frame. No short cut (not chosen at checkpoint 1).
import { useEffect, useRef, useState } from 'react';
import { BUILDING, FACILITIES, HOME_TYPES, MEDIA } from './content';
import { Edge, I, Icon, Slot } from './Parts';
import s from './louvre.module.css';

// BROCHURE p.10 (Mamsha: a 1.4 km white sandy beach); freehold: content.ts WHY; AG03 (sizes, floor to floor)
const FACTS: [string, string][] = [['Freehold', 'Every nationality'], [BUILDING.range, 'Home sizes'], [BUILDING.storey, 'Floor to floor'], ['1.4 km', 'White beach at Mamsha']];
const HAS_ICON = [I.pool, I.leaf, I.film, I.lounge];
const TYPE_ICON = [I.studio, I.bed, I.bed, I.crown];
const FILM = { src: 'film/louvre', label: 'The film' };
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

export default function FilmSection() {
 const video = useRef<HTMLVideoElement>(null);
 const [has, setHas] = useState(false);
 const [chapters, setChapters] = useState<[number, string][]>([]);
 const [now, setNow] = useState(-1);
 // does the film exist yet: a HEAD request (no media is fetched until the visitor plays)
 useEffect(() => {
  let gone = false;
  fetch(`${MEDIA}/${FILM.src}.mp4`, { method: 'HEAD' }).then(r => { if (!gone) setHas(r.ok); }).catch(() => {});
  fetch(`${MEDIA}/film/chapters.json`).then(r => r.ok ? r.json() : {}).then((c: { long?: [number, string][] }) => { if (!gone) setChapters(c.long ?? []); }).catch(() => {});
  return () => { gone = true; };
 }, []);
 useEffect(() => {
  const v = video.current; if (!v) return;
  const t = () => setNow(v.currentTime > 0 ? v.currentTime : -1);
  v.addEventListener('timeupdate', t); return () => v.removeEventListener('timeupdate', t);
 }, [has]);
 const at = chapters.reduce((k, [t], i) => (now >= t ? i : k), -1);

 return <section id="film" className={`${s.deep} ${s.film}`} aria-label="The film">
  <Edge side="bottom" tone="deep" lift />
  <header className={s.head}>
   <p className={s.filmBy} data-reveal>Aldar × Louvre Abu Dhabi</p>
   <i className={s.rule} data-reveal style={{ '--i': 1 } as React.CSSProperties} aria-hidden="true" />
   <h2 className={s.filmLine} data-reveal style={{ '--i': 2 } as React.CSSProperties}>Every inch an artwork.</h2>
  </header>

  <dl className={s.filmFacts}>
   {FACTS.map(([v, k], i) => <div key={k} data-reveal style={{ '--i': i } as React.CSSProperties}><dd>{v}</dd><dt>{k}</dt></div>)}
  </dl>

  <div className={s.filmFrame} data-reveal="photo">
   {has
    ? <video ref={video} src={`${MEDIA}/${FILM.src}.mp4`} poster={`${MEDIA}/${FILM.src}.webp`} controls playsInline preload="metadata" aria-label={FILM.label} />
    : <Slot name="The film" file={`${FILM.src}.mp4 · ${FILM.src}.webp`} eyebrow="About 70 s · coming" />}
  </div>
  <ol className={s.chapters} aria-label="Chapters">
   {chapters.length ? chapters.map(([t, name], i) => <li key={name} data-reveal style={{ '--i': i, color: i === at ? 'var(--pearl)' : undefined } as React.CSSProperties}>
    <button type="button" onClick={() => { const v = video.current; if (v) { v.currentTime = t; v.play().catch(() => {}); } }}><small>{mmss(t)}</small>{name}</button></li>)
    : ['The district', 'Arrival', 'The home', 'Sunset deck'].map((c, i) => <li key={c} data-reveal style={{ '--i': i, opacity: .5 } as React.CSSProperties}><small>0:00</small>{c}</li>)}
  </ol>

  <div className={s.panels}>
   <div>
    <p className={s.panelEye} data-reveal>For residents</p>
    <ul className={s.list}>{FACILITIES.map(([k, c], i) => <li key={k} data-reveal style={{ '--i': i } as React.CSSProperties}><Icon d={HAS_ICON[i]} /><span><b className={s.key}>{k}</b><i className={s.cap}>{c}</i></span></li>)}</ul>
   </div>
   <div>
    <p className={s.panelEye} data-reveal>The homes</p>
    <ul className={s.list}>{HOME_TYPES.map(([k, c], i) => <li key={k} data-reveal style={{ '--i': i } as React.CSSProperties}><Icon d={TYPE_ICON[i]} /><span><b className={s.key}>{k}</b><i className={s.cap}>{c}</i></span></li>)}</ul>
   </div>
  </div>
 </section>;
}
