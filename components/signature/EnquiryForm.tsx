'use client';
// The page's lead form: the main site's own fields, words and address (/api/leads, then /thank-you), so a lead lands in the same database, mails
// and sheet. Only the look and the source tag (LEAD_SOURCE) are this page's.
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { campaignQuery, readAttribution } from '@/lib/attribution';
import { copy } from '@/components/landing/copy';
import { withLang } from '@/lib/i18n';
import { LEAD_SOURCE } from './content';
import s from './signature.module.css';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, t = copy.en.form;
type ErrorKey = keyof typeof t.errors;

export default function EnquiryForm() {
 const router = useRouter();
 const [busy, setBusy] = useState(false), [error, setError] = useState<ErrorKey | null>(null), [badEmail, setBadEmail] = useState(false);

 async function submit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault(); if (busy) return;
  const form = e.currentTarget, data = new FormData(form), email = String(data.get('email') || '').trim();
  setError(null);
  if (!EMAIL.test(email)) { setBadEmail(true); form.querySelector<HTMLInputElement>('[name=email]')?.focus(); return; }
  setBadEmail(false); setBusy(true);
  try {
   const r = await fetch('/api/leads', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
    name: data.get('name'), title: data.get('title'), company: data.get('company'), email, phone: data.get('phone'), role: data.get('role'), country: data.get('country'), website_url: data.get('website_url'), description: data.get('description'),
    hp_extra: data.get('hp_extra') === 'on', newsletter: data.get('newsletter') === 'on', planPath: '', planName: '', lang: 'en', source: LEAD_SOURCE, attribution: readAttribution(),
   }) });
   if (!r.ok) throw (await r.json().catch(() => ({}))).error ?? 'server';
   try { sessionStorage.setItem('rt-lead', JSON.stringify({ email, at: Date.now() })); } catch { /* storage blocked */ }
   const q = campaignQuery(); router.push(withLang(`/thank-you${q ? `?${q}` : ''}`, 'en'));
  } catch (err) { setBusy(false); setError(typeof err === 'string' && err in t.errors ? err as ErrorKey : 'server'); }
 }

 return <form className={s.form} onSubmit={submit} noValidate data-reveal="">
  <label><span>{t.name}</span><input placeholder=" " name="name" autoComplete="name" maxLength={120} /></label>
  <label><span>{t.jobTitle}</span><input placeholder=" " name="title" autoComplete="organization-title" maxLength={120} /></label>
  <label><span>{t.company}</span><input placeholder=" " name="company" autoComplete="organization" maxLength={160} /></label>
  <label><span>{t.phone}</span><input placeholder=" " name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
  <label data-wide="" data-bad={badEmail || undefined}><span>{t.email} <b aria-hidden="true">*</b></span><input placeholder=" " name="email" type="email" autoComplete="email" required maxLength={200} aria-invalid={badEmail || undefined} aria-describedby={badEmail ? 'enquiry-email' : undefined} onInput={() => badEmail && setBadEmail(false)} />{badEmail && <small id="enquiry-email" role="alert">{t.errors.email}</small>}</label>
  <details data-wide=""><summary><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8h14" /><path d="M8 1v14" /></svg>{t.more}</summary><div>
   <label><span>{t.role}</span><select name="role" defaultValue=""><option value="" />{t.roles.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><svg viewBox="0 0 14 8" aria-hidden="true"><path d="M1 1l6 6 6-6" /></svg></label>
   <label><span>{t.country}</span><input placeholder=" " name="country" autoComplete="country-name" maxLength={80} /></label>
   <label data-wide=""><span>{t.website}</span><input placeholder=" " name="website_url" type="url" inputMode="url" maxLength={300} /></label>
   <label data-wide=""><span>{t.description}</span><textarea name="description" rows={3} maxLength={4000} placeholder={t.descriptionHint} /></label>
  </div></details>
  <input type="checkbox" name="hp_extra" tabIndex={-1} autoComplete="off" className={s.trap} aria-hidden="true" />
  {error && <p className={s.formError} data-wide="" role="alert">{t.errors[error]}</p>}
  <button type="submit" data-wide="" disabled={busy}>{busy ? t.sending : 'Let’s talk about your project'}<i><svg viewBox="0 0 26 12" aria-hidden="true"><path d="M0 6h24M19 1l5 5-5 5" /></svg></i></button>
  <label className={s.formCheck} data-wide=""><input type="checkbox" name="newsletter" /><span>{t.newsletter}</span></label>
  <p data-wide="">{t.privacy}</p>
 </form>;
}
