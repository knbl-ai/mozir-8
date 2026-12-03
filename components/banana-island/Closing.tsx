'use client';
// 6 · The close (admin 12-03: "these elements should appear on top of scrolling-3, not individual section"): the Downloads
// panel ("Take the villa with you", R-PIPE-DOWNLOADS: every page has one; placeholder) and the enquiry card ("Arrange a
// private viewing", placeholder: posts nowhere) are overlays on the pinned pool-terrace stage (PoolScroll.tsx): glassy
// deep-green panels over the furnished view, downloads from the right, then the form from the left. Then the footer.
import { useState } from 'react';
import { PROJECT } from './content';
import { Icon, Motif, Stitch, Wordmark } from './Brand';
import v from './villa.module.css';

const FILES: [string, string, string][] = [['film', 'The film', 'MP4 · 1080p'], ['photo', 'Photographs', 'WebP · 2048 px'], ['plan', 'Floor plans', '1st & 2nd floor · PDF'], ['pin', 'Location map', 'PNG']];
const BONE = '#F4EDE0', STARCH = '#E3D3B2', LIFT = '#7FB596';

export function DownloadsPanel() {
 return <div id="downloads" className={`${v.glass} ${v.dlPanel}`} aria-label="Downloads">
  <div className={v.glassHead}><Motif size={36} ring={BONE} dot={STARCH} /><p className={v.eyebrow}>Downloads</p></div>
  <h2 className={v.glassTitle}>Take the villa with you</h2>
  <Stitch width={180} color={STARCH} />
  <ul className={v.dl}>{FILES.map(([ic, k, c]) => <li key={k}><b><Icon k={ic} size={30} color={BONE} accent={LIFT} />{k}</b><span className={v.cap}>{c}</span></li>)}</ul>
  <span className={v.dlAll} aria-disabled="true"><Icon k="download" size={20} color={BONE} accent={LIFT} />Download everything · soon</span>
  {/* TODO(downloads): the zip and the files once the film and stills are final (R-PIPE-DOWNLOADS) */}
 </div>;
}

export function EnquiryCard() {
 const [sent, setSent] = useState(false);
 const [bad, setBad] = useState<{ name?: string; email?: string }>({});
 const send = (ev: React.FormEvent<HTMLFormElement>) => {
  ev.preventDefault();
  const f = new FormData(ev.currentTarget), name = String(f.get('name') || '').trim(), email = String(f.get('email') || '').trim();
  const b = { name: name ? undefined : 'Your name, please', email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? undefined : email ? 'This address looks incomplete' : 'Your email, please' };
  setBad(b); if (!b.name && !b.email) setSent(true);
 };
 return <aside id="enquire" className={`${v.glass} ${v.formCard}`} aria-label="Enquire">
  <div className={v.glassHead}><Motif size={36} ring={BONE} dot={STARCH} /><p className={v.eyebrow}>Enquire</p></div>
  <h2 className={v.glassTitle}>Arrange a private viewing</h2>
  <Stitch width={180} color={STARCH} />
  {sent ? <p className={v.glassNote}>Thank you. This page is in preparation: the enquiry was not sent anywhere yet.</p>
   : <form className={v.form} onSubmit={send} noValidate>
    <label><span>Name{bad.name && <em role="alert">{bad.name}</em>}</span><input name="name" autoComplete="name" aria-invalid={!!bad.name} /></label>
    <label><span>Email{bad.email && <em role="alert">{bad.email}</em>}</span><input name="email" type="email" autoComplete="email" aria-invalid={!!bad.email} /></label>
    <label><span>Phone</span><input name="phone" type="tel" autoComplete="tel" /></label>
    <button type="submit" className={v.send}>Send enquiry</button>
   </form>}
  {/* TODO(enquiry): where the form posts and who answers (Oystra and Solaire post nowhere either) */}
 </aside>;
}

export function Footer() {
 return <footer className={`${v.deep} ${v.foot}`} style={{ position: 'relative' }}>
  <div className={`${v.wrap} ${v.footGrid}`} data-reveal>
   {/* the film's end card (build_motion.py el_end): the sun, the wordmark, VILLA, a stitched rule, the place */}
   <div className={v.mark} style={{ justifyItems: 'start', textAlign: 'left' }}>
    <Motif size={46} ring="#F4EDE0" dot="#E3D3B2" />
    <Wordmark color="#F4EDE0" accent="#7FB596" className={v.footWm} label={PROJECT.name} />
    <p className={v.markVilla} style={{ paddingLeft: 0 }}>VILLA</p>
    <Stitch width={240} color="#E3D3B2" />
    <p className={v.markLine}>{PROJECT.place}</p>
   </div>
   <dl className={v.footFacts}>
    <div><dt>Address</dt><dd>{PROJECT.address}</dd></div>
    <div><dt>Architecture</dt><dd>{PROJECT.architects}</dd></div>
   </dl>
  </div>
  <div className={`${v.wrap} ${v.footEnd}`} data-reveal>
   <p className={v.small}>Pictures are our visualisations of the villa after the architects&apos; drawings (sheets A101–A103). Areas follow the sheets and may change.
    Drive times are free-flow estimates on OpenStreetMap roads. Map data © OpenStreetMap contributors.</p>
  </div>
 </footer>;
}
