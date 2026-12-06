'use client';
// 2 · The film, on the deep band (Solaire's FilmSection, one cut): the credit and the line on top, the villa in figures, the
// film in a fine-edged 16:9 frame. Media contract: film/<FILM>.mp4 + film/<FILM>.jpg (poster). A HEAD request decides
// whether the player or the designed empty frame shows.
// The final film, v2 (admin 12-06: the facade re-takes): nigeria-film-v2-1080p48 (pipeline/signature/film/nigeria/renders; 1080p,
// 48 fps, 100.6 s, with sound): new S15 aerial, S0 drone and S1 (forecourt → charcoal pivot door → hall → slider → pool), S1 1.5 s
// longer than v1's, so every chapter after it is 1.5 s later. A new file name, so no day-cached v1 is served (v1 stays in the bucket).
// The poster is the film's opening (admin 12-03: "first frame of video to be thumbnail"): frame 0 is black (fade from black
// to 0.44 s, the title card building until ~1 s), so it is the frame at 1.0 s, the S15 aerial with the full title card:
// film/nigeria-film-v2-1080p48-first.jpg (ffmpeg -ss 1.0 -frames:v 1 -q:v 2). Chapters: CHAPTERS below.
import { useEffect, useRef, useState } from 'react';
import { FACTS, MEDIA, PROJECT } from './content';
import { Slot } from './Parts';
import { Icon, Motif, Stitch } from './Brand';
import v from './villa.module.css';

const FILM = 'film/nigeria-film-v2-1080p48';
const DUR = 100.62;   // the film's length (index.html #root)
// Chapters under the film (admin 12-03: "icons under video similar to oystra and solaire + navigate in timeline"; the
// pattern is Oystra's FilmSection .fsChapters). Times are the shot starts of pipeline/signature/film/nigeria/index.html;
// names are the film's own on-screen labels (compositions/motion.html .nm) where one exists ("Arrival" has none: the title
// card and the drone to the carport). [start s, name, icon]
const CHAPTERS: [number, string, string][] = [
 [0, 'Arrival', 'car'],                       // opening title + S0 drone, "Parking"
 [8.04, '1st floor', 'floor1'],               // S1 forecourt → front door (opens ~13.3 s) → hall → dining → slider (~20 s)
 [22.0, 'The pool terrace', 'pool'],          // v2: S1 steps out onto the pool deck (label at 22.50) + S8 "On the Lagos Lagoon"
 [29.08, 'Family living', 'sofa'],            // S2 family wing, past the kitchens
 [36.5, 'Cinema', 'screen'],                  // S2 cinema (label at 36.92)
 [43.12, 'Dining room', 'dining'],            // S16 dining + "Living room" with the piano
 [50.12, 'Guest bedroom', 'bed'],             // S4 "Ante room" → "Guest bedroom"
 [61.12, 'Office', 'desk'],                   // the office clip
 [64.12, 'Up to the 2nd floor', 'stairs'],    // the floor change + S5 stairs, landing, "The lagoon, from the terrace"
 [79.12, 'Master bedroom', 'bed'],            // S11
 [86.62, 'Gym', 'gym'],                       // S6 "Gym", S7 "Family lounge"
 [92.62, 'Evenings by the water', 'sun'],     // S17 to the end card
 // (v2, 12-06: every time after S1's start is v1's + 1.5 s, except the pool terrace: v1 18.0 → 22.0, where the new S1 reaches the deck)
];
// Under the chapters, Oystra's two lists (FilmSection .fsPanels: "For residents" / "The homes"): a line icon, a title, a
// small caps line, hairlines between. Figures only from the sheets as the film shows them (build_motion.py labels and
// icon rows, content plan); a row with a film moment seeks the film there and plays; rows without one are not links.
// [icon, title, line, seconds | null]
// admin 12-03 (2): "just 4 items … facts which make sense": two headline facts per column, no facilities (the floor
// explorer has the rooms). Sources: A101 / A102 sheet titles ("CONCEPTUAL GROUND FLOOR PLAN- 620 M2", "CONCEPTUAL FIRST FLOOR
// PLAN- 480 M2"; the page calls them 1st and 2nd floor), A101 "540 M2 Outdoor area" and pool 1600 × 500; apartment.yaml (the
// plot's east end borders the Lagos Lagoon); bedrooms counted in plan.json: guest bedroom (1st floor) + two master bedrooms
// 41.7 and 42.9 m² + bedrooms 1 and 2 (2nd floor) = 5; the staff quarters (BQ) are not counted. Times: the film's chapters
// (film v2: the S8 lagoon shot starts at 26.04 s).
const GROUNDS: [string, string, string, number | null][] = [
 ['lagoon', 'On the Lagos Lagoon', 'Banana Island, Lagos · waterfront plot', 26.04],
 ['pool', 'Pool terrace', '540 m² outdoor · pool 16 × 5 m', 22.0],
];
const HOUSE: [string, string, string, number | null][] = [
 ['floors', 'Two floors', '1st floor 620 m² · 2nd floor 480 m²', 64.12],
 ['bed', 'Five bedrooms', 'Two master suites with private terraces', 79.12],
];
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

export default function FilmSection() {
 const [has, setHas] = useState<boolean | undefined>();
 const video = useRef<HTMLVideoElement>(null);
 const row = useRef<HTMLOListElement>(null);
 const [now, setNow] = useState(-1);
 useEffect(() => {
  let gone = false;
  fetch(`${MEDIA}/${FILM}.mp4`, { method: 'HEAD' }).then(r => { if (!gone) setHas(r.ok); }).catch(() => { if (!gone) setHas(false); });
  return () => { gone = true; };
 }, []);
 useEffect(() => {
  const vd = video.current; if (!vd) return;
  const tick = () => setNow(vd.currentTime > 0 || !vd.paused ? vd.currentTime : -1);
  ['timeupdate', 'seeked', 'play'].forEach(e => vd.addEventListener(e, tick));
  return () => ['timeupdate', 'seeked', 'play'].forEach(e => vd.removeEventListener(e, tick));
 }, [has]);
 const at = CHAPTERS.reduce((k, [t], i) => (now >= t ? i : k), -1);
 // keep the playing chapter in view in the phone's scrolling row
 useEffect(() => { const li = row.current?.children[at] as HTMLElement | undefined; if (li && row.current && row.current.scrollWidth > row.current.clientWidth) row.current.scrollTo({ left: li.offsetLeft - 16, behavior: 'smooth' }); }, [at]);
 const play = (t: number) => { const vd = video.current; if (!vd) return; vd.currentTime = t + .01; vd.play().catch(() => {}); };
 // from the lists: bring the film into view, then play from there
 const jump = (t: number) => { video.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); play(t); };
 // one grid for both columns, filled row by row (left, right, left, right…), so each pair of rows shares one height and
 // the columns end level; on phones CSS order puts the left column first
 const cell = ([ic, k, c, t]: (typeof HOUSE)[number], col: number, i: number) => {
  const inner = <><Icon k={ic} size={36} color="#F4EDE0" accent="#7FB596" /><span><b>{k}</b><i>{c}</i></span>{t != null && <em aria-hidden="true">{mmss(t)} ▸</em>}</>;
  return <li key={k} className={v.fCell} data-reveal style={{ '--i': i, '--o': col * 10 + i + 1 } as React.CSSProperties}>{t != null
   ? <button type="button" onClick={() => jump(t)} aria-label={`${k}: play the film from ${mmss(t)}`}>{inner}</button> : <div>{inner}</div>}</li>;
 };
 const key = (e: React.KeyboardEvent, i: number) => {
  const j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? CHAPTERS.length - 1 : -1;
  if (j < 0 || j >= CHAPTERS.length) return; e.preventDefault(); (row.current?.querySelectorAll('button')[j] as HTMLButtonElement | undefined)?.focus();
 };
 return <section id="film" className={`${v.deep} ${v.film}`} aria-label="The film">
  <header className={v.head}>
   {/* admin 12-03: the sun and Davinci bigger (the logo, not the word), the statement on one line + a small subtitle */}
   <Motif size={88} ring="#F4EDE0" dot="#E3D3B2" />
   <p className={v.filmCredit} data-reveal style={{ marginTop: 22 }}><span>Architecture by</span><img src={`${MEDIA}/brand/davinci-bone.png`} alt={PROJECT.architects} width={931} height={254} /></p>
   <span style={{ marginTop: 22 }}><Stitch width={260} color="#E3D3B2" center /></span>
   <h2 className={v.filmLine} data-reveal style={{ '--i': 2 } as React.CSSProperties}>A private villa on the Lagos Lagoon</h2>
   <p className={v.filmSub} data-reveal style={{ '--i': 3 } as React.CSSProperties}>Built around a garden open to the sky</p>
  </header>
  <dl className={v.filmFacts}>
   {FACTS.map(([ic, val, k], i) => <div key={k} data-reveal style={{ '--i': i } as React.CSSProperties}><Icon k={ic} size={40} color="#F4EDE0" accent="#7FB596" /><dd>{val}</dd><dt>{k}</dt></div>)}
  </dl>
  <div className={v.filmFrame} data-reveal="photo">
   {has ? <video ref={video} src={`${MEDIA}/${FILM}.mp4`} poster={`${MEDIA}/${FILM}-first.jpg`} controls playsInline preload="metadata" aria-label="The film of Banana Island Villa" />
    : <Slot name="The film" file={`${FILM}.mp4 · ${FILM}-first.jpg`} eyebrow="Film coming" />}
  </div>
  {has && <ol ref={row} className={v.chapters} aria-label="Chapters of the film" data-reveal>
   {CHAPTERS.map(([t, name], i) => { const end = CHAPTERS[i + 1]?.[0] ?? DUR, fill = i < at ? 1 : i === at ? Math.min(1, (now - t) / (end - t)) : 0;
    return <li key={name} style={{ '--fill': fill.toFixed(3) } as React.CSSProperties}>
     <button type="button" data-on={i === at || undefined} data-past={i < at || undefined} aria-current={i === at ? 'true' : undefined}
      onClick={() => play(t)} onKeyDown={e => key(e, i)} aria-label={`${name}, from ${mmss(t)}`}>
      <span className={v.chTime}>{mmss(t)}</span><span className={v.chName}>{name}</span>
     </button>
    </li>; })}
  </ol>}
  {has && <ul className={v.fGrid} aria-label="The estate, and the house">
   <li className={v.fEye} data-reveal style={{ '--o': 0 } as React.CSSProperties}>The estate</li>
   <li className={v.fEye} data-reveal style={{ '--o': 10 } as React.CSSProperties}>The house</li>
   {GROUNDS.flatMap((g, i) => [cell(g, 0, i), cell(HOUSE[i], 1, i)])}
  </ul>}
  {/* the Davinci credit: resolved 12-03 as "Architecture by" + the logo on the hero's end set (Hero.tsx) */}
 </section>;
}
