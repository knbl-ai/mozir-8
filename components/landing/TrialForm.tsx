'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';
import Button from './Button';
import DimensionLine from './DimensionLine';
import { campaignQuery, readAttribution } from '@/lib/attribution';
import { withLang } from '@/lib/i18n';
import type { LandingCopy } from './copy';
import s from './landing.module.css';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
type ErrorKey = keyof LandingCopy['form']['errors'];
type State = { step: 'idle' } | { step: 'sending' } | { step: 'done'; email: string };

// The demo request: the lead is posted (the floor plan upload field was removed, RESID-64).
// `bare` (the /meet page for conference stands): only the form, tagged source=conference, no redirect; after a send it shows the thanks and clears itself for the next person.
export default function TrialForm({ t, lang, bare = false }: { t: LandingCopy['form']; lang: 'en' | 'he'; bare?: boolean }) {
 const [state, setState] = useState<State>({ step: 'idle' });
 const router = useRouter();
 const [error, setError] = useState<ErrorKey | null>(null);
 const [emailError, setEmailError] = useState(false);
 const busy = state.step === 'sending';

 async function submit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const email = String(data.get('email') || '').trim();
  if (!EMAIL.test(email)) { setEmailError(true); return; }
  setEmailError(false);
  setError(null);
  try {
   setState({ step: 'sending' });
   const r = await fetch('/api/leads', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
    name: data.get('name'), title: data.get('title'), company: data.get('company'), email, phone: data.get('phone'), role: data.get('role'), country: data.get('country'), website_url: data.get('website_url'), description: data.get('description'), hp_extra: data.get('hp_extra') === 'on', newsletter: data.get('newsletter') === 'on',
    planPath: '', planName: '', lang, source: bare ? 'conference' : 'landing', attribution: readAttribution(),
   }) });
   if (!r.ok) throw (await r.json().catch(() => ({}))).error ?? 'server';
   setState({ step: 'done', email });
   if (bare) { setTimeout(() => setState({ step: 'idle' }), 5000); return; }
   // the thank-you page is its own address (an ad campaign's conversion page), with the campaign's tags on it
   try { sessionStorage.setItem('rt-lead', JSON.stringify({ email, at: Date.now() })); } catch { /* storage blocked */ }
   const q = campaignQuery();
   router.push(withLang(`/thank-you${q ? `?${q}` : ''}`, lang));
  } catch (err) {
   setState({ step: 'idle' });
   setError(typeof err === 'string' && err in t.errors ? err as ErrorKey : err === 'email' ? 'email' : 'server');
  }
 }

 const panel = (  state.step === 'done'
   ? <div className={s.formPanel} role="status">
     <svg className={s.doneIcon} viewBox="0 0 52 52" aria-hidden><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg>
     <h3 className={s.stepTitle}>{t.doneTitle}</h3>
     <p className={s.stepBody}>{t.done(state.email)}</p>
     <button type="button" className={s.linkButton} onClick={() => { setState({ step: 'idle' }); }}>{t.again}</button>
    </div>
   : <form className={s.formPanel} onSubmit={submit} noValidate>
     <div className={s.row}>
      <label className={s.field}><span>{t.name}</span><input name="name" autoComplete="name" maxLength={120} /></label>
      <label className={s.field}><span>{t.jobTitle}</span><input name="title" autoComplete="organization-title" maxLength={120} /></label>
     </div>
     <div className={s.row}>
      <label className={s.field}><span>{t.company}</span><input name="company" autoComplete="organization" maxLength={160} /></label>
      <label className={s.field}><span>{t.phone}</span><input name="phone" type="tel" autoComplete="tel" maxLength={40} dir="ltr" /></label>
     </div>
     <label className={s.field} data-invalid={emailError || undefined}>
      <span>{t.email}<b className={s.star} aria-hidden>*</b><span className={s.srOnly}> ({t.required})</span></span>
      <input name="email" type="email" autoComplete="email" required maxLength={200} dir="ltr" aria-invalid={emailError || undefined} aria-describedby={emailError ? 'email-error' : undefined} onInput={() => emailError && setEmailError(false)} />
      {emailError && <small id="email-error" className={s.fieldError}>{t.errors.email}</small>}
     </label>
     <details className={s.more}>
      <summary>{t.more}</summary>
      <div className={s.moreBody}>
      <div className={s.row}>
       <label className={s.field}><span>{t.role}</span><select name="role" defaultValue=""><option value="" />{t.roles.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
       <label className={s.field}><span>{t.country}</span><input name="country" autoComplete="country-name" maxLength={80} /></label>
      </div>
      <label className={s.field}><span>{t.website}</span><input name="website_url" type="url" inputMode="url" maxLength={300} dir="ltr" /></label>
     <label className={s.field}><span>{t.description}</span><textarea name="description" rows={3} maxLength={4000} placeholder={t.descriptionHint} /></label>
      </div>
     </details>
     {/* Spam trap: hidden from people, filled in by bots. */}
     <input type="checkbox" name="hp_extra" tabIndex={-1} autoComplete="off" className={s.trap} aria-hidden />
     {error && <p className={s.formError} role="alert">{t.errors[error]}</p>}
     <Button type="submit" tone="dark" disabled={busy} className={s.submit}>{state.step === 'sending' ? t.sending : t.submit}</Button>
     <label className={s.consent}><input type="checkbox" name="newsletter" /><span>{t.newsletter}</span></label>
     <p className={s.privacy}>{t.privacy}</p>
    </form>);

 if (bare) return panel;
 return <section id="try" className={s.trial} aria-labelledby="try-title">
  <div className={s.trialIntro}>
   <h2 id="try-title" className={s.sectionTitle}>{t.title}</h2>
   <DimensionLine className={s.trialDim} tone="dark" />
   <p className={s.trialLede}>{t.lede}</p>
   <ul className={s.points}>{t.points.map(p => <li key={p}><Check size={16} strokeWidth={2} aria-hidden />{p}</li>)}</ul>
  </div>

  {panel}
 </section>;
}
