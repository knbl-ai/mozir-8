'use client';
// Option A · Split view. Desktop: the plan and a slim room index on the left, a large picture on the right that swaps in
// place; the room, its m², the floor and ‹ › on one header line over it; edge arrows and an expand button (lightbox) on it. Hovering a room (plan or index) shows it at once;
// nothing needs a scroll. Phone: the plan small and sticky on top, under it a swipe carousel of every picture of the floor;
// swiping lights the room on the plan, tapping the plan brings its pictures.
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../Brand';
import { Arrows, Edges, Expand, FloorSwitch, Lightbox, Picture, Plan, RoomTitle, pic, useArrows, useFloors, useNarrow, useTour, type Floor } from './shared';
import x from './explorer.module.css';

export default function OptionA() {
 const floors = useFloors(), t = useTour(floors), narrow = useNarrow(), keys = useArrows(t.step);
 const [big, setBig] = useState(false);
 if (!t.floor || !t.room) return <div className={x.loading} />;
 const { floor, room, at } = t;
 const count = room.images.length > 1 ? `${at.k + 1} of ${room.images.length}` : undefined;
 if (narrow) return <><PhoneA floors={floors} t={t} onExpand={() => setBig(true)} />{big && <Lightbox floors={floors} t={t} onClose={() => setBig(false)} />}</>;
 // admin 12-03: one header line across both columns (the floor switch over the plan, the room in hand over the picture),
 // so the switch no longer leaves an empty stretch; an expand button and edge arrows on the picture
 return <div className={x.a} onKeyDown={keys}>
  <div className={x.aHeadL}><FloorSwitch floors={floors} f={at.f} onFloor={t.setFloor} /></div>
  <div className={x.aHeadR}><RoomTitle room={room} floor={floor} count={count} /><Arrows step={t.step} /></div>
  <div className={x.aLeft}>
   <div className={x.aPlan}><Plan floor={floor} active={room.id} onPick={r => t.pick(at.f, r)} onHover={r => r != null && t.pick(at.f, r)} label={false} /></div>
   <ol className={x.aIndex} data-rooms aria-label={`Rooms on the ${floor.name}`}>
    {floor.rooms.map((r, i) => <li key={r.id}><button type="button" aria-current={i === at.r || undefined} onClick={() => t.pick(at.f, i)} onPointerEnter={e => { if (e.pointerType === 'mouse') t.pick(at.f, i); }}>
     <Icon k={r.icon} size={20} accent={i === at.r ? undefined : 'transparent'} /><span>{r.name}</span><small>{r.area?.replace(' outdoor', '') ?? ''}</small></button></li>)}
   </ol>
  </div>
  <figure className={x.aRight}>
   <div className={x.stage}>
    <Picture src={t.shot && pic(t.shot)} alt={room.name} className={x.aPic} eager />
    <Edges step={t.step} />
    <Expand onClick={() => setBig(true)} />
   </div>
  </figure>
  {big && <Lightbox floors={floors} t={t} onClose={() => setBig(false)} />}
 </div>;
}

function PhoneA({ floors, t, onExpand }: { floors: Floor[]; t: ReturnType<typeof useTour>; onExpand: () => void }) {
 const { floor, room, at } = t;
 const strip = useRef<HTMLDivElement>(null), lock = useRef(false);
 const slides = floor!.rooms.flatMap((r, ri) => r.images.map((im, k) => ({ r, ri, k, im })));
 // the carousel follows the tour (plan taps, floor switch) …
 useEffect(() => {
  const el = strip.current; if (!el) return;
  const i = slides.findIndex(s => s.ri === at.r && s.k === at.k); const c = el.children[i] as HTMLElement | undefined;
  if (c && Math.abs(el.scrollLeft - c.offsetLeft) > 4) { lock.current = true; el.scrollTo({ left: c.offsetLeft, behavior: 'smooth' }); setTimeout(() => { lock.current = false; }, 500); }
 }, [at.f, at.r, at.k]); // eslint-disable-line react-hooks/exhaustive-deps
 // … and a swipe moves the tour
 const onScroll = () => {
  const el = strip.current; if (!el || lock.current) return;
  const i = Math.round(el.scrollLeft / el.clientWidth), s = slides[i];
  if (s && (s.ri !== at.r || s.k !== at.k)) t.goto(at.f, s.ri, s.k);
 };
 return <div className={x.aPhone}>
  <div className={x.aStick}>
   <FloorSwitch floors={floors} f={at.f} onFloor={t.setFloor} />
   <Plan floor={floor!} active={room!.id} onPick={r => t.pick(at.f, r)} label={false} />
  </div>
  <div ref={strip} className={x.aStrip} onScroll={onScroll} aria-label="Pictures, swipe for more">
   {slides.map(s => <figure key={s.im} className={x.aSlide}>
    <div className={x.stage}><img src={pic(s.im)} alt={s.r.name} loading="lazy" /><Expand onClick={onExpand} /></div>
    <figcaption><RoomTitle room={s.r} floor={floor!} count={s.r.images.length > 1 ? `${s.k + 1} of ${s.r.images.length}` : undefined} /></figcaption>
   </figure>)}
  </div>
  <p className={x.hint}>Swipe the pictures, or tap a room on the plan</p>
 </div>;
}
