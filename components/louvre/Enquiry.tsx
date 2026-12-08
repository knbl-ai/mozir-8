'use client';
// Over the furnishing film (ScrollFilm BUILD): during its first half "Why Saadiyat" is written in the sky through the glass
// (content.ts WHY, each line with its source); from half way the Beyond Real Estate enquiry pane sits in the glass.
// Placement by the picture's geometry comes with the real frames; the form posts nowhere yet (a demo): it says so.
import { useState } from 'react';
import { PROJECT, WHY } from './content';
import { I, Icon } from './Parts';
import s from './louvre.module.css';

const WHY_ICON = [I.key, I.star, I.frame, I.leaf];
// 12-08 admin: "fix these labels to appear on empty sky, not crossing bars". Measured on the BUILD frames (build/hd, the
// camera is locked, so the bronze mullions stand still in every frame; x as a share of the 1920 px picture): frames at
// 16.2–16.9, 32.5–33.1, 39.9–40.5, 59.7–60.4, 64.9–65.5, 80.1–81.4 %; the window head at 9.8–10.6 % of the height,
// the horizon ~49 %. Clear sky: the left pane right of the neighbouring balconies (23.5–32.5), the wide middle pane
// (40.5–59.7, two items + the heading) and the right pane (65.5–80.1). Each item: [centre x, width] in the picture.
const PANE: [number, number][] = [[.28, .078], [.4535, .084], [.5495, .084], [.728, .118]];

export function Why() {
 return <div className={s.why} aria-label="Why Saadiyat">
  <p className={`${s.eyebrow} ${s.whyHead}`}>Why Saadiyat</p>
  <ul className={s.whyList}>
   {WHY.map(([k, line], i) => <li key={k} style={{ '--x': PANE[i][0], '--w': PANE[i][1] } as React.CSSProperties}><Icon d={WHY_ICON[i]} className={s.icon} /><span><b className={s.key}>{k}</b><i className={s.cap}>{line}</i></span></li>)}
  </ul>
 </div>;
}

export default function Enquiry() {
 const [sent, setSent] = useState(false);
 const [bad, setBad] = useState<{ name?: string; email?: string }>({});
 const send = (ev: React.FormEvent<HTMLFormElement>) => {
  ev.preventDefault();
  const f = new FormData(ev.currentTarget), name = String(f.get('name') || '').trim(), email = String(f.get('email') || '').trim();
  const b = { name: name ? undefined : 'Your name, please', email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? undefined : email ? 'This address looks incomplete' : 'Your email, please' };
  setBad(b);
  if (!b.name && !b.email) setSent(true);
 };
 return <aside id="enquire" className={s.enquire} aria-label="Enquire">
  <p className={s.eyebrow}>{PROJECT.agent}</p>
  <h2 className={s.title}>Arrange a private viewing.</h2>
  {sent ? <p className={s.lede}>Thank you. This is a demonstration page: the enquiry was not sent. Write to {PROJECT.agentMail}.</p>
   : <form className={s.form} onSubmit={send} noValidate>
    <label><span>Name{bad.name && <em role="alert">{bad.name}</em>}</span><input name="name" autoComplete="name" aria-invalid={!!bad.name} /></label>
    <label><span>Email{bad.email && <em role="alert">{bad.email}</em>}</span><input name="email" type="email" autoComplete="email" aria-invalid={!!bad.email} /></label>
    <label><span>Phone</span><input name="phone" type="tel" autoComplete="tel" /></label>
    <button type="submit" className={s.send}>Send enquiry</button>
   </form>}
 </aside>;
}
