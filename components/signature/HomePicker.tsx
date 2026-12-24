'use client';
// Technology, part 2: an app panel for choosing a home. Left: the top floors of the film's tower with a button per floor; one floor at a time is
// lit, as in the campaign film. Right: the panel. Floor 30 shows its home cut open, and a press on a room plays that room's recorded dive in the
// same frame (it starts and ends on the home's own picture). The other floors are not available and show a pale plan. Inside a room its name, area
// and size are drawn over the picture, with the room on the film's mini plan.
import { useEffect, useRef, useState } from 'react';
import { MEDIA, SELECTOR } from './content';
import { FLOORS, HOME, ROOMS, type RoomId } from './home';
import { MINI, MINI_ROOMS } from './mini';
import s from './signature.module.css';

const OPEN = 30, Play = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z" /></svg>;
type Hover = { onPointerEnter: (e: React.PointerEvent) => void; onPointerLeave: (e: React.PointerEvent) => void };
const hover = (on: () => void, off: () => void): Hover => ({ onPointerEnter: e => { if (e.pointerType === 'mouse') on(); }, onPointerLeave: e => { if (e.pointerType === 'mouse') off(); } });

/** The area counts up while the caption comes in. */
function Count({ to }: { to: number }) {
 const [n, setN] = useState(0);
 useEffect(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(to); return; }
  let id = 0; const t0 = performance.now() + 250, tick = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 1100)); setN(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) id = requestAnimationFrame(tick); };
  id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
 }, [to]);
 return <>{n}</>;
}

export default function HomePicker() {
 const [floor, setFloor] = useState(OPEN), [peek, setPeek] = useState<number | null>(null);   // the chosen floor; the one under the pointer
 const [over, setOver] = useState<RoomId | null>(null);
 const [room, setRoom] = useState<RoomId | null>(null), [dive, setDive] = useState<'off' | 'load' | 'on'>('off'), [landed, setLanded] = useState(false);
 const films = useRef<Partial<Record<RoomId, HTMLVideoElement | null>>>({}), root = useRef<HTMLDivElement>(null), view = useRef<HTMLDivElement>(null), bars = useRef<Partial<Record<RoomId, HTMLElement | null>>>({}), hand = useRef(false), playing = useRef<RoomId | null>(null);
 const now = dive === 'off' ? peek ?? floor : floor, open = now === OPEN, cur = ROOMS.find(r => r.id === room), hot = dive === 'off' ? ROOMS.find(r => r.id === over) : undefined;

 const surface = () => { playing.current = null; Object.values(films.current).forEach(v => v?.pause()); setDive('off'); setLanded(false); setRoom(null); };
 const pick = (n: number) => { surface(); setPeek(null); setFloor(n); };
 const enter = (id: RoomId) => {
  const v = films.current[id]; if (!v) return;
  Object.values(films.current).forEach(o => { if (o !== v) o?.pause(); });
  playing.current = id; setFloor(OPEN); setPeek(null); setOver(null); setLanded(false); setRoom(id); setDive('load');
  if (innerWidth <= 860 && view.current) scrollTo({ top: view.current.getBoundingClientRect().top + scrollY - 130, behavior: 'smooth' });
  v.currentTime = 0; v.play().catch(() => { if (playing.current === id) surface(); });
 };
 const warm = (id: RoomId) => { const v = films.current[id]; if (v && v.preload !== 'auto') v.preload = 'auto'; };   // the pointer is on it: fetch it before the press

 useEffect(() => {   // a floor answers the visitor's own hand only: not a page that scrolls under a resting mouse
  let x = -1, y = -1, scrolled = -1e9;
  const move = (e: PointerEvent) => { hand.current = x >= 0 && (e.clientX !== x || e.clientY !== y) && performance.now() - scrolled > 160; x = e.clientX; y = e.clientY; }, scroll = () => { scrolled = performance.now(); hand.current = false; setPeek(null); };
  addEventListener('pointermove', move, true); addEventListener('scroll', scroll, { passive: true });
  return () => { removeEventListener('pointermove', move, true); removeEventListener('scroll', scroll); };
 }, []);
 useEffect(() => {   // the playing room: its progress line, and the caption only while the camera is down in the room
  if (dive !== 'on' || !cur) return; const v = films.current[cur.id]; let id = 0;
  const tick = () => { if (v) { setLanded(v.currentTime > cur.inside[0] && v.currentTime < cur.inside[1]); bars.current[cur.id]?.style.setProperty('--p', String(v.duration ? v.currentTime / v.duration : 0)); } id = requestAnimationFrame(tick); };
  id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
 }, [dive, cur]);

 const floorHover = (n: number) => ({ onPointerMove: (e: React.PointerEvent) => { if (e.pointerType === 'mouse' && hand.current) setPeek(n); }, onPointerLeave: () => setPeek(null) }), roomHover = (id: RoomId) => hover(() => { setOver(id); warm(id); }, () => setOver(null));
 return <section className={s.pick} ref={root} data-dive={dive === 'off' ? undefined : dive} onKeyDown={e => { if (e.key === 'Escape') surface(); }} aria-label={SELECTOR.title}>
  <header className={s.pickHead}><h3 className={s.h3}>{SELECTOR.title}</h3><p>{SELECTOR.text}</p></header>

  <div className={s.tower}>
   <img src={`${MEDIA}/home/tower.webp`} loading="lazy" width={1400} height={2260} alt="The upper floors of a wide glass residential tower at sunset, palms on its roof; the home on floor 30 is open and lit" />
   <svg className={s.towerLine} viewBox="0 0 1400 2260" aria-hidden="true">
    <defs><linearGradient id="pickFloor" x1="0" x2="1"><stop offset="0" stopColor="#ff9a68" stopOpacity=".5" /><stop offset=".45" stopColor="#ee6a2b" stopOpacity=".42" /><stop offset="1" stopColor="#ee6a2b" stopOpacity=".78" /></linearGradient></defs>
    {FLOORS.map(f => <path key={f.n} data-on={f.n === now || undefined} data-free={f.n === OPEN || undefined} d={f.d} {...floorHover(f.n)} onClick={() => pick(f.n)} />)}
   </svg>
   <div className={s.floors} role="group" aria-label="Choose a floor">
    <p style={{ top: `${FLOORS[0].y[0] / 22.6}%` }} aria-hidden="true">Choose a floor</p>
    {FLOORS.map(f => <button type="button" key={f.n} className={s.floor} data-on={f.n === now || undefined} data-free={f.n === OPEN || undefined} aria-pressed={f.n === floor} aria-label={`Floor ${f.n}, ${f.n === OPEN ? 'available' : 'not available'}`} style={{ top: `${f.y[0] / 22.6}%`, height: `${(f.y[1] - f.y[0]) / 22.6}%` }} {...floorHover(f.n)} onClick={() => pick(f.n)}><span><em>Floor</em>{f.n}</span></button>)}
   </div>
  </div>

  <div className={s.panel}>
   <div className={s.panelTop}>
    <h4>{room && cur ? <><button type="button" onClick={surface}>Residence {OPEN}A</button><i>/</i>{cur.name}</> : <>Residence {now}A</>}</h4>
    {!room && <span className={s.state} data-free={open || undefined}>{open ? 'Available' : 'Not available'}</span>}
    {room ? <button type="button" className={s.panelBtn} onClick={surface}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg><b>Close<span> video</span></b></button>
     : open ? <p>Click a room to step inside</p> : <button type="button" className={s.panelBtn} onClick={() => pick(OPEN)}>See floor {OPEN}</button>}
   </div>

   <div className={s.view} ref={view} data-off={open ? undefined : ''}>
    <div className={s.scene}>
     <div className={s.home}>
      <img src={`${MEDIA}/home/home.webp`} loading="lazy" width={1220} height={1040} alt="Residence 30A in 3D with its ceiling removed, seen from above" />
      <svg viewBox="0 0 1220 1040" aria-hidden="true">
       <path className={s.homeDim} data-on={hot ? '' : undefined} fillRule="evenodd" d={`M0 0H1220V1040H0Z${(hot ?? ROOMS[0]).d}`} />
       {ROOMS.map(r => <path key={r.id} className={s.room} data-on={r.id === hot?.id || undefined} d={r.d} pathLength={1} {...roomHover(r.id)} onClick={() => enter(r.id)} />)}
      </svg>
      <img className={s.planOff} src={`${MEDIA}/home/plan.webp`} loading="lazy" width={1220} height={1040} alt="" />
      {ROOMS.map((r, i) => <button type="button" key={r.id} className={s.pin} data-on={r.id === hot?.id || undefined} data-load={(dive === 'load' && r.id === room) || undefined} style={{ left: `${r.pin[0] / 12.2}%`, top: `${r.pin[1] / 10.4}%`, ['--i' as string]: i }} tabIndex={open && dive === 'off' ? 0 : -1} aria-label={`Play the video of the ${r.name.toLowerCase()}, ${r.m2} square metres`} {...roomHover(r.id)} onFocus={() => warm(r.id)} onClick={() => enter(r.id)}><i><Play /></i><b>{r.name}</b></button>)}
     </div>
     {ROOMS.map(r => <video key={r.id} ref={v => { films.current[r.id] = v; }} className={s.dive} data-on={r.id === room || undefined} aria-hidden={r.id !== room || undefined} src={`${MEDIA}/home/${r.dive}`} muted playsInline preload="none" aria-label={`A walk through the ${r.name.toLowerCase()} of ${HOME.name}`} onPlaying={() => { if (playing.current === r.id) setDive('on'); }} onEnded={() => { if (playing.current === r.id) surface(); }} onError={() => { if (playing.current === r.id) surface(); }} />)}
    </div>
    <div className={s.homeFacts}><p>{HOME.area}<small> m²</small></p><ul>{HOME.facts.map(f => <li key={f}>{f}</li>)}</ul></div>
    {cur && landed && <div className={s.roomCap} key={cur.id}>
     <p className={s.capName}><span><b>{cur.name}</b></span><strong><Count to={cur.m2} /> m²</strong></p><i />
     <p className={s.capSize}>{MINI_ROOMS[cur.id].size}</p>
     <svg viewBox="-2 0 466 346" aria-hidden="true"><path className={s.capRoom} d={MINI_ROOMS[cur.id].d} /><path className={s.capGlass} d={MINI.glass} /><path className={s.capWalls} d={MINI.walls} fillRule="evenodd" /><path className={s.capLine} d={MINI_ROOMS[cur.id].d} pathLength={1} /></svg>
    </div>}
   </div>

   <div className={s.rooms} role="group" aria-label="Choose a room" data-off={open ? undefined : ''} inert={!open}>{ROOMS.map(r => <button type="button" key={r.id} ref={b => { bars.current[r.id] = b; }} data-on={r.id === (room ?? hot?.id) || undefined} data-play={(r.id === room) || undefined} aria-pressed={r.id === room} {...roomHover(r.id)} onFocus={() => warm(r.id)} onClick={() => enter(r.id)}>
    <span className={s.thumb}><img src={`${MEDIA}/home/${r.id}-thumb.webp`} width={384} height={216} loading="lazy" alt="" /><i><Play /></i></span><span className={s.roomName}>{r.name}<small>{r.m2} m²</small></span></button>)}</div>
  </div>
  <p className={s.srOnly} aria-live="polite">{open ? '' : `Residence ${now}A is not available`}</p>
 </section>;
}
