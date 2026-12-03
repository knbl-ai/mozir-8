'use client';
// The floor explorer, round 4 (admin 12-03: "propose 3 options … prioritizing UX"). Shared parts of the three prototypes
// (?explorer=a|b|c): the curated tour (the rooms that have real pictures and matter, in walk order), one state hook that
// browses picture → room → floor with ‹ › and the arrow keys, the plan (only the curated rooms are hit areas), the floor
// switch, a cross-fading picture and a swipe hook. Data: public/projects/banana-island-villa/plan/rooms.json.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MEDIA } from '../content';
import { Icon } from '../Brand';
import x from './explorer.module.css';

type RawRoom = { id: string; name: string; area: string | null; icon: string; images: string[]; rect: [number, number, number, number] };
type RawFloor = { id: string; name: string; area: string; image: string; size: [number, number]; rooms: RawRoom[] };
export type Room = RawRoom & { floor: number };
export type Floor = { id: string; name: string; area: string; image: string; size: [number, number]; rooms: Room[]; all: RawRoom[] };

// admin 12-03: only rooms whose pictures were used to make the film's shots or the scroll widgets, in the film's order
const TOUR: Record<string, [string, Partial<RawRoom>?][]> = {
 L0: [['carport', { name: 'Arrival', area: 'Parking · 75.4 m²' }], ['entry'], ['hall'], ['pool_deck'], ['famliv'], ['cinema'], ['dining'], ['living'],
  ['ante'], ['gbed'], ['office'], ['stairhall']],
 L1: [['hall1', { name: 'Landing & library' }], ['mlounge'], ['mbedN'], ['terrace_n'], ['mbedS'], ['gym'], ['famlounge']],
};
export const pic = (id: string, sm = false) => `${MEDIA}/rooms/${id}${sm ? '.sm' : ''}.webp`;
export const CROP = { y0: 190, y1: 860 };

export function useFloors() {
 const [floors, setFloors] = useState<Floor[]>([]);
 useEffect(() => {
  fetch(`${MEDIA}/plan/rooms.json`).then(r => r.json()).then((d: { floors: RawFloor[] }) => setFloors(d.floors.map((f, fi) => ({
   ...f, all: f.rooms,
   rooms: TOUR[f.id].map(([id, over]) => { const r = f.rooms.find(q => q.id === id)!; return { ...r, ...over, floor: fi } as Room; }),
  })))).catch(() => {});
 }, []);
 return floors;
}

// one place in the tour: floor, room, picture. step(±1) goes picture → room → floor, wrapping at the ends
export function useTour(floors: Floor[]) {
 const [at, setAt] = useState({ f: 0, r: 0, k: 0 });
 const floor = floors[at.f], room = floor?.rooms[at.r], shot = room?.images[Math.min(at.k, room.images.length - 1)];
 const pick = useCallback((f: number, r: number) => setAt({ f, r, k: 0 }), []);
 const setFloor = useCallback((f: number) => setAt({ f, r: 0, k: 0 }), []);
 const goto = useCallback((f: number, r: number, k: number) => setAt({ f, r, k }), []);
 const step = useCallback((d: number, byRoom = false) => setAt(a => {
  if (!floors.length) return a;
  const R = floors[a.f].rooms[a.r];
  if (!byRoom && a.k + d >= 0 && a.k + d < R.images.length) return { ...a, k: a.k + d };
  let f = a.f, r = a.r + d;
  if (r < 0) { f = (f - 1 + floors.length) % floors.length; r = floors[f].rooms.length - 1; }
  if (r >= floors[f].rooms.length) { f = (f + 1) % floors.length; r = 0; }
  return { f, r, k: d < 0 && !byRoom ? floors[f].rooms[r].images.length - 1 : 0 };
 }), [floors]);
 // preload the neighbours so ‹ › never waits
 useEffect(() => {
  if (!floor || !room) return;
  const nr = floor.rooms[(at.r + 1) % floor.rooms.length], pr = floor.rooms[(at.r - 1 + floor.rooms.length) % floor.rooms.length];
  [room.images[at.k + 1], nr?.images[0], pr?.images[0]].filter(Boolean).forEach(id => { new Image().src = pic(id!); });
 }, [floor, room, at.r, at.k]);
 const flat = useMemo(() => floors.flatMap(f => f.rooms), [floors]);
 return { at, floor, room, shot, pick, setFloor, goto, step, flat };
}

// arrow keys while the explorer has focus inside it
export function useArrows(step: (d: number, byRoom?: boolean) => void) {
 return (e: React.KeyboardEvent) => {
  const t = e.target as HTMLElement;
  if (t.closest('input,select,textarea')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  else if (e.key === 'ArrowDown' || e.key === 'PageDown') { if (t.closest('[data-rooms]')) { e.preventDefault(); step(1, true); } }
  else if (e.key === 'ArrowUp' || e.key === 'PageUp') { if (t.closest('[data-rooms]')) { e.preventDefault(); step(-1, true); } }
 };
}

// a horizontal swipe on an element: left = next, right = previous
export function useSwipe(on: (d: number) => void) {
 const start = useRef<{ x: number; y: number } | null>(null);
 return {
  onPointerDown: (e: React.PointerEvent) => { if (e.pointerType !== 'mouse') start.current = { x: e.clientX, y: e.clientY }; },
  onPointerUp: (e: React.PointerEvent) => { const s = start.current; start.current = null; if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) on(dx < 0 ? 1 : -1); },
  onPointerCancel: () => { start.current = null; },
 };
}

export function useNarrow(px = 760) {
 const [n, setN] = useState(false);
 useEffect(() => { const m = matchMedia(`(max-width:${px}px)`), f = () => setN(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, [px]);
 return n;
}

export function FloorSwitch({ floors, f, onFloor, tone = 'light' }: { floors: Floor[]; f: number; onFloor: (f: number) => void; tone?: 'light' | 'dark' }) {
 return <div className={x.switch} data-tone={tone} role="tablist" aria-label="Floor">
  {floors.map((fl, i) => <button key={fl.id} type="button" role="tab" aria-selected={i === f} onClick={() => onFloor(i)}>
   <span>{fl.name}</span><small>{fl.area}</small></button>)}
 </div>;
}

// the plan: the floor's photoreal top-down, the tour's rooms as hit areas with a green diamond each; the room in hand is lit
export function Plan({ floor, active, onPick, onHover, label = true }: { floor: Floor; active?: string; onPick: (r: number) => void; onHover?: (r: number | null) => void; label?: boolean }) {
 const [W, H] = floor.size, px = (r: Room['rect']) => ({ x: r[0] / 1000 * W, y: r[1] / 1000 * H, w: (r[2] - r[0]) / 1000 * W, h: (r[3] - r[1]) / 1000 * H });
 const act = floor.rooms.find(r => r.id === active), a = act && px(act.rect);
 const order = [...floor.rooms.keys()].sort((i, j) => { const A = floor.rooms[i].rect, B = floor.rooms[j].rect; return (B[2] - B[0]) * (B[3] - B[1]) - (A[2] - A[0]) * (A[3] - A[1]); });
 return <svg className={x.plan} viewBox={`0 ${CROP.y0} ${W} ${CROP.y1 - CROP.y0}`} role="group" aria-label={`${floor.name} plan; the lagoon is on the right`} onPointerLeave={() => onHover?.(null)}>
  <image href={`${MEDIA}/${floor.image}`} x={0} y={0} width={W} height={H} preserveAspectRatio="none" />
  {a && <path className={x.dim} fillRule="evenodd" d={`M0 0H${W}V${H}H0Z M${a.x} ${a.y}h${a.w}v${a.h}h${-a.w}Z`} />}
  {order.map(i => { const r = floor.rooms[i], b = px(r.rect); return <rect key={r.id} className={x.hit} data-on={r.id === active || undefined} x={b.x} y={b.y} width={b.w} height={b.h} rx={5}
   onPointerEnter={e => { if (e.pointerType === 'mouse') onHover?.(i); }} onClick={() => onPick(i)}><title>{r.name}</title></rect>; })}
  {floor.rooms.map(r => { const b = px(r.rect), cx = b.x + b.w / 2, cy = b.y + b.h / 2, h = r.id === active ? 0 : 14; return <path key={r.id} className={x.mark} d={`M${cx} ${cy - h}L${cx + h} ${cy}L${cx} ${cy + h}L${cx - h} ${cy}Z`} />; })}
  {label && act && a && <text className={x.planLabel} x={Math.min(W - 20, Math.max(20, a.x + a.w / 2))} y={Math.max(CROP.y0 + 40, a.y - 14)} textAnchor="middle">{act.name}</text>}
 </svg>;
}

// a picture that cross-fades: the previous one stays under the new one until it has loaded
export function Picture({ src, alt, className, eager }: { src?: string; alt: string; className?: string; eager?: boolean }) {
 const [shown, setShown] = useState(src), [under, setUnder] = useState<string | undefined>();
 useEffect(() => { if (src && src !== shown) { setUnder(shown); setShown(src); } }, [src]); // eslint-disable-line react-hooks/exhaustive-deps
 return <div className={`${x.picture} ${className ?? ''}`}>
  {under && <img src={under} alt="" aria-hidden="true" />}
  {shown && <img key={shown} className={x.fadeIn} src={shown} alt={alt} loading={eager ? 'eager' : undefined} onAnimationEnd={() => setUnder(undefined)} />}
 </div>;
}

export function Arrows({ step, dark, small }: { step: (d: number) => void; dark?: boolean; small?: boolean }) {
 return <div className={x.arrows} data-dark={dark || undefined} data-small={small || undefined}>
  <button type="button" onClick={() => step(-1)} aria-label="Previous picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
  <button type="button" onClick={() => step(1)} aria-label="Next picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
 </div>;
}

export function RoomTitle({ room, floor, count }: { room: Room; floor: Floor; count?: string }) {
 return <div className={x.title}>
  <Icon k={room.icon} size={30} />
  <div><p className={x.name}>{room.name}</p><p className={x.meta}>{[room.area, floor.name, count].filter(Boolean).join('  ·  ')}</p></div>
 </div>;
}

// large ‹ › click zones on the picture's left and right edges (shown on hover; always on touch screens)
export function Edges({ step, dark }: { step: (d: number) => void; dark?: boolean }) {
 const chev = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
 return <>
  <button type="button" className={x.edge} data-side="l" data-dark={dark || undefined} onClick={() => step(-1)} aria-label="Previous picture">{chev('M15 5l-7 7 7 7')}</button>
  <button type="button" className={x.edge} data-side="r" data-dark={dark || undefined} onClick={() => step(1)} aria-label="Next picture">{chev('M9 5l7 7-7 7')}</button>
 </>;
}

export function Expand({ onClick }: { onClick: () => void }) {
 return <button type="button" className={x.expand} onClick={onClick} aria-label="Show the picture full screen" title="Full screen">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg></button>;
}

// the full-screen lightbox: the picture contained, edge arrows, Esc, the arrow keys and swipe; the room's caption and a
// counter (this picture among all the tour's pictures)
export function Lightbox({ floors, t, onClose }: { floors: Floor[]; t: ReturnType<typeof useTour>; onClose: () => void }) {
 const close = useRef<HTMLButtonElement>(null), back = useRef<HTMLElement | null>(null), swipe = useSwipe(t.step);
 const { floor, room, at, shot } = t;
 useEffect(() => {
  back.current = document.activeElement as HTMLElement; close.current?.focus({ preventScroll: true });
  const html = document.documentElement, was = html.style.overflow; html.style.overflow = 'hidden';
  return () => { html.style.overflow = was; back.current?.focus({ preventScroll: true }); };
 }, []); // eslint-disable-line react-hooks/exhaustive-deps
 if (!floor || !room || !shot) return null;
 const all = floors.flatMap(f => f.rooms.flatMap(r => r.images.map(im => `${r.floor}:${r.id}:${im}`)));
 const n = all.indexOf(`${at.f}:${room.id}:${shot}`) + 1;
 // keys are handled here and stopped (React events would otherwise bubble out of the portal to the explorer's handler too);
 // the dialog takes focus on any click inside it (tabIndex -1), so the keys keep working
 const key = (e: React.KeyboardEvent) => { e.stopPropagation();
  if (e.key === 'Escape') onClose(); else if (e.key === 'ArrowRight') { e.preventDefault(); t.step(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); t.step(-1); } };
 return createPortal(<div className={x.lb} role="dialog" aria-modal="true" aria-label={`${room.name}, full screen`} tabIndex={-1} onKeyDown={key}>
  <div className={x.lbStage} {...swipe}>
   <Picture src={pic(shot)} alt={room.name} className={x.lbPic} eager />
   <Edges step={t.step} dark />
  </div>
  <div className={x.lbBar}>
   <RoomTitle room={room} floor={floor} count={room.images.length > 1 ? `${at.k + 1} of ${room.images.length}` : undefined} />
   <p className={x.lbCount}>{n} / {all.length}</p>
  </div>
  <button ref={close} type="button" className={x.lbClose} onClick={onClose} aria-label="Close full screen">
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
 </div>, document.body);
}
