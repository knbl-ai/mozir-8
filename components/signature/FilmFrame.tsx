'use client';
// The campaign film, as wide as the screen. It runs in a loop while it is on screen, silent at first. In its corner: play/stop (a film
// stopped by hand stays stopped), sound and voice, each on its own (both off at first). Under it, evenly along its width: the three chapters.
// The picture is always muted: film-v2/sound.mp4 (music and interface sounds) and film-v2/voice.mp4 (the narrator) are loaded on the first
// press and played by Web Audio in step with it; the music steps back while the narrator speaks (FILM.speech). All three have the same length.
import { useCallback, useEffect, useRef, useState } from 'react';
import { FILM, MEDIA } from './content';
import s from './signature.module.css';

type Track = 'sound' | 'voice';
type Playing = { nodes: Partial<Record<Track, AudioBufferSourceNode>>; from: number; at: number };
const UNDER = .28;      // the music under the voice

export default function FilmFrame() {
 const video = useRef<HTMLVideoElement>(null), asked = useRef(false), stopped = useRef(false), bars = useRef<(HTMLElement | null)[]>([]);
 const ctx = useRef<AudioContext | null>(null), gain = useRef<Partial<Record<Track, GainNode>>>({}), data = useRef<Partial<Record<Track, AudioBuffer>>>({});
 const playing = useRef<Playing | null>(null), on = useRef<Record<Track, boolean>>({ sound: false, voice: false }), off = useRef(0);
 const [heard, setHeard] = useState({ sound: false, voice: false }), [runs, setRuns] = useState(false), [chapter, setChapter] = useState(-1);

 const hush = useCallback(() => { Object.values(playing.current?.nodes ?? {}).forEach(n => { try { n.stop(); } catch {} n.disconnect(); }); playing.current = null; }, []);
 const start = useCallback((again = false) => {      // both tracks from the picture's own second; a track already in step is left alone, so nothing is heard twice or cut
  const v = video.current, c = ctx.current; if (!v || !c || v.paused || v.seeking || v.readyState < 3) return;
  const t = v.currentTime, was = playing.current; if (was && (again || Math.abs(was.from + c.currentTime - was.at - t) > .15)) hush();
  const p = playing.current ?? { nodes: {}, from: t, at: c.currentTime }, now = c.currentTime, from = p.from + now - p.at;
  (['sound', 'voice'] as const).forEach(k => { const b = data.current[k], g = gain.current[k]; if (!b || !g || p.nodes[k] || from >= b.duration) return; const n = c.createBufferSource(); n.buffer = b; n.connect(g); n.start(now, from); p.nodes[k] = n; });
  if (Object.keys(p.nodes).length) playing.current = p;
 }, [hush]);
 const level = useCallback((quick = .08) => {
  const c = ctx.current, v = video.current; if (!c || !v) return; const t = v.currentTime, speaks = on.current.voice && !!data.current.voice && FILM.speech.some(([a, b]) => t > a - .3 && t < b + .1);
  gain.current.sound?.gain.setTargetAtTime(on.current.sound ? (speaks ? UNDER : 1) : 0, c.currentTime, quick); gain.current.voice?.gain.setTargetAtTime(on.current.voice ? 1 : 0, c.currentTime, .03);
 }, []);

 useEffect(() => {
  const v = video.current; if (!v) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver(([e]) => {
   if (!e.isIntersecting) v.pause(); else if (!stopped.current && (!calm || asked.current)) v.play().catch(() => {});
  }, { threshold: .15 });
  let frame = 0;
  const tick = () => {
   const t = v.currentTime, C = FILM.chapters; let now = -1; C.forEach((c, i) => { if (t >= c.at - .05) now = i; }); setChapter(now);
   C.forEach((c, i) => bars.current[i]?.style.setProperty('--p', String(Math.max(0, Math.min(1, (t - c.at) / ((C[i + 1]?.at ?? (v.duration || c.at + 1)) - c.at))))));
   const p = playing.current, c = ctx.current; if (p && c && !v.paused && !v.seeking) { off.current = Math.abs(p.from + c.currentTime - p.at - t) > .15 ? off.current + 1 : 0; if (off.current > 12) { off.current = 0; start(true); } }      // only a lasting difference: never a stutter
   level(.12); if (!v.paused) frame = requestAnimationFrame(tick);
  };
  const go = () => { cancelAnimationFrame(frame); start(); tick(); }, halt = () => { hush(); cancelAnimationFrame(frame); tick(); };
  v.addEventListener('playing', go); v.addEventListener('seeked', go); v.addEventListener('seeking', hush); v.addEventListener('waiting', hush); v.addEventListener('pause', halt); io.observe(v);
  return () => { io.disconnect(); cancelAnimationFrame(frame); hush(); v.removeEventListener('playing', go); v.removeEventListener('seeked', go); v.removeEventListener('seeking', hush); v.removeEventListener('waiting', hush); v.removeEventListener('pause', halt); ctx.current?.close(); ctx.current = null; gain.current = {}; };
 }, [hush, level, start]);

 const toggle = async (k: Track) => {
  const want = !on.current[k]; on.current[k] = want; setHeard({ ...on.current });
  if (!ctx.current) {
   const nav = navigator as Navigator & { audioSession?: { type: string } }; if (nav.audioSession) nav.audioSession.type = 'playback';      // iPhone: heard with the ring switch off too, like any video
   const c = new AudioContext(); ctx.current = c; (['sound', 'voice'] as const).forEach(n => { const g = c.createGain(); g.gain.value = 0; g.connect(c.destination); gain.current[n] = g; });
  }
  const c = ctx.current; c.resume().catch(() => {});
  if (want && !data.current[k]) {
   try { const r = await fetch(`${MEDIA}/film-v2/${k}.mp4`); if (!r.ok) throw new Error(String(r.status)); data.current[k] = await c.decodeAudioData(await r.arrayBuffer()); }
   catch { on.current[k] = false; setHeard({ ...on.current }); return; }
   start();
  }
  level(.03);
 };
 const play = () => { const v = video.current; if (!v) return; asked.current = true; stopped.current = false; v.play().catch(() => {}); };
 const run = () => { const v = video.current; if (!v) return; if (v.paused) play(); else { asked.current = true; stopped.current = true; v.pause(); } };
 const jump = (at: number) => { const v = video.current; if (!v) return; v.currentTime = at; play(); };
 const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

 return <figure className={s.film} id="film">
  <div className={s.filmBox}>
   <video ref={video} src={`${MEDIA}/film-v2/film.mp4`} poster={`${MEDIA}/film-v2/poster.webp`} muted loop playsInline preload="metadata" aria-label={FILM.label} onPlay={() => setRuns(true)} onPause={() => setRuns(false)} />
   <div className={s.filmKeys}>
    <button type="button" className={s.filmKey} aria-label={runs ? 'Stop the film' : 'Play the film'} onClick={run}><svg viewBox="0 0 24 24" aria-hidden="true">{runs ? <path d="M8.5 5.5v13M15.5 5.5v13" /> : <path d="M7.5 5l11 7-11 7z" />}</svg></button>
    <button type="button" className={s.filmKey} aria-pressed={heard.sound} aria-label="Music and sound" title="Sound" onClick={() => toggle('sound')}>
     <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />{heard.sound ? <><path data-wave="" d="M15.2 9a4.2 4.2 0 0 1 0 6" /><path data-wave="" d="M17.8 6.5a7.8 7.8 0 0 1 0 11" /></> : <path d="M15.5 9.5l5 5M20.5 9.5l-5 5" />}</svg>
    </button>
    <button type="button" className={s.filmKey} aria-pressed={heard.voice} aria-label="Narrator’s voice" title="Voice" onClick={() => toggle('voice')}>
     <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3.5" width="6" height="10.5" rx="3" /><path d="M5.8 11.5a6.2 6.2 0 0 0 12.4 0M12 17.7v3" />{!heard.voice && <path d="M4.5 4.5l15 15" />}</svg>
    </button>
   </div>
  </div>
  <div className={s.chapters} role="group" aria-label="Go to a part of the film">
    {FILM.chapters.map((c, i) => <button type="button" key={c.name} className={s.chapter} aria-current={chapter === i || undefined} aria-label={`${c.name}, from ${clock(c.at)}`} onClick={() => jump(c.at)}><i ref={e => { bars.current[i] = e; }} /><small>{clock(c.at)}</small>{c.name}</button>)}
  </div>
  {FILM.note && <figcaption className={s.filmNote}>{FILM.note}</figcaption>}
 </figure>;
}
