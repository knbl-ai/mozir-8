'use client';
import Link from 'next/link';
import LanguageSwitch from '@/components/LanguageSwitch';
import Logo from '@/components/brand/Logo';
import { useLang, withLang } from '@/lib/i18n';
import { copy } from './copy';
import TrialForm from './TrialForm';
import s from './landing.module.css';

// /meet: only the lead form, for phones and iPads at a conference stand (leads are tagged source=conference).
export default function MeetForm() {
 const lang = useLang();
 return <div className={s.page}>
  <header className={s.header}>
   <Link href={withLang('/', lang)} className={s.brand} aria-label="residence.tech"><Logo /></Link>
   <LanguageSwitch id="meet-lang" compact />
  </header>
  <main className={s.thanks}>
   <TrialForm t={copy[lang].form} lang={lang === 'he' ? 'he' : 'en'} bare />
  </main>
 </div>;
}
