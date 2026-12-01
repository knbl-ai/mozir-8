'use client';
// Over the furnishing film (ScrollFilm BUILD): during its first half "Why Barbados" is set in the sky through the glass
// (placeholders until each line has a cited public source: TODO.why); from half way the enquiry pane slides into the
// glass. Placement by the picture's geometry comes with the real frames (step 5); the form posts nowhere yet.
import { useState } from 'react';
import { TODO } from './content';
import { I, Icon, Todo } from './Parts';
import s from './solaire.module.css';

const WHY: [string, string][] = [[I.shell, 'Tax'], [I.walk, 'Ownership'], [I.palm, 'Flights']];

export function Why() {
 return <div className={s.why} aria-label="Why Barbados">
  <p className={s.eyebrow}>Why Barbados</p>
  <ul className={s.whyList}>
   {WHY.map(([d, k]) => <li key={k}><Icon d={d} className={s.icon} /><b className={s.key}>{k}</b><Todo>Source needed</Todo></li>)}
  </ul>
  <p className={s.cap} style={{ marginTop: 18 }}>{TODO.why}</p>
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
  <p className={s.eyebrow}>Enquire</p>
  <h2 className={s.title}>Arrange a private viewing.</h2>
  {sent ? <p className={s.lede}>Thank you. This page is in preparation: the enquiry was not sent anywhere yet.</p>
   : <form className={s.form} onSubmit={send} noValidate>
    <label><span>Name{bad.name && <em role="alert">{bad.name}</em>}</span><input name="name" autoComplete="name" aria-invalid={!!bad.name} /></label>
    <label><span>Email{bad.email && <em role="alert">{bad.email}</em>}</span><input name="email" type="email" autoComplete="email" aria-invalid={!!bad.email} /></label>
    <label><span>Phone</span><input name="phone" type="tel" autoComplete="tel" /></label>
    <button type="submit" className={s.send}>Send enquiry</button>
   </form>}
 </aside>;
}
