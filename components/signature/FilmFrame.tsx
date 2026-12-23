'use client';
// The campaign film, as wide as the screen. It runs in a loop while it is on screen, silent at first. Two line signs in its
// corner: play/stop (a film stopped by hand stays stopped) and sound on/off (the picture runs on). Files: public/projects/signature/film/film.mp4 + poster.webp; replacing them there is
// enough (then empty FILM.note in content.ts).
import { useEffect, useRef, useState } from 'react';
import { FILM, MEDIA } from './content';
import s from './signature.module.css';

export default function FilmFrame() {
 const video = useRef<HTMLVideoElement>(null), asked = useRef(false), stopped = useRef(false);
 const [sound, setSound] = useState(false), [runs, setRuns] = useState(false);
 useEffect(() => {
  const v = video.current; if (!v) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver(([e]) => {
   if (!e.isIntersecting) v.pause(); else if (!stopped.current && (!calm || asked.current)) v.play().catch(() => {});
  }, { threshold: .15 });
  io.observe(v); return () => io.disconnect();
 }, []);
 const toggle = () => { const v = video.current; if (!v) return; v.muted = !v.muted; setSound(!v.muted); };
 const run = () => { const v = video.current; if (!v) return; asked.current = true; stopped.current = !v.paused; if (v.paused) v.play().catch(() => {}); else v.pause(); };
 return <figure className={s.film} id="film">
  <div className={s.filmBox}>
   <video ref={video} src={`${MEDIA}/film/film.mp4`} poster={`${MEDIA}/film/poster.webp`} muted loop playsInline preload="metadata" aria-label={FILM.label} onPlay={() => setRuns(true)} onPause={() => setRuns(false)} />
   <div className={s.filmKeys}>
   <button type="button" className={s.filmKey} aria-label={runs ? 'Stop the film' : 'Play the film'} onClick={run}><svg viewBox="0 0 24 24" aria-hidden="true">{runs ? <path d="M8.5 5.5v13M15.5 5.5v13" /> : <path d="M7.5 5l11 7-11 7z" />}</svg></button>
   <button type="button" className={s.filmKey} aria-pressed={sound} aria-label="Film sound" onClick={toggle}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />{sound ? <><path data-wave="" d="M15.2 9a4.2 4.2 0 0 1 0 6" /><path data-wave="" d="M17.8 6.5a7.8 7.8 0 0 1 0 11" /></> : <path d="M15.5 9.5l5 5M20.5 9.5l-5 5" />}</svg>
   </button>
   </div>
  </div>
  {FILM.note && <figcaption className={s.filmNote}>{FILM.note}</figcaption>}
 </figure>;
}
