// Under the film: the same project cut for each place it is seen, every piece in its true proportions (one common height) and wearing
// the few signs of its place: a player, a story, a viewfinder, a browser window. The signs are drawn, only the film's play is a button.
import { Mark } from '@/components/brand/Logo';
import { FORMATS, MEDIA } from './content';
import s from './signature.module.css';

const img = (n: string) => `${MEDIA}/creative/${n}.webp`;
const toFilm = () => document.getElementById('film')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });

const OVER = {
 film: <><button type="button" className={s.fxPlay} aria-label="Go to the campaign film" onClick={toFilm}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" /></svg></button><span className={s.fxTime} aria-hidden="true" /></>,
 phone: <span className={s.fxStory} aria-hidden="true">
  <span className={s.fxBars}><i /><i /><i /></span>
  <span className={s.fxActs}>
   <svg viewBox="0 0 24 24" data-like=""><path d="M12 20.3S3.5 15.3 3.5 9.3A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.7c0 6-8.5 11-8.5 11z" /></svg>
   <svg viewBox="0 0 24 24"><path d="M20.5 11.5a8.5 8 0 0 1-12.3 7.2L3.5 20l1.5-4.2A8 8 0 1 1 20.5 11.5z" /></svg>
   <svg viewBox="0 0 24 24"><path d="M21 3.5L10.5 14M21 3.5l-6.5 17-4-6.5-6.5-4z" /></svg>
  </span>
 </span>,
 image: <span className={s.fxLens} aria-hidden="true"><i /><i /><i /><i /><b /></span>,
};

export default function Formats() {
 return <div className={s.formats}>
  <h3 className={s.h3} data-reveal>{FORMATS.title}</h3>
  <ul className={s.formatRow}>{FORMATS.items.map((f, i) => <li key={f.key} data-kind={f.key} data-reveal="open" style={{ ['--i' as string]: i }}>
   <div className={s.formatPic}>{f.key === 'page'
    ? <div className={s.site} role="img" aria-label={f.alt}>
      <div className={s.siteTop}><i /><i /><i /><span>{FORMATS.address}</span></div>
      <div className={s.siteView}><div className={s.sitePage}>
       <div className={s.siteNav}><Mark /><i /><i /><i /></div>
       <div className={s.siteHero}><img src={img('page-a')} alt="" loading="lazy" /><b>{FORMATS.pageTitle}</b></div>
       <div className={s.siteText}><i /><i /><u /></div>
       <img src={img('page-b')} alt="" loading="lazy" />
       <div className={s.sitePair}><img src={img('phone')} alt="" loading="lazy" /><img src={img('image')} alt="" loading="lazy" /></div>
      </div><span className={s.siteBar} /></div>
     </div>
    : <><img src={img(f.key)} alt={f.alt} loading="lazy" />{OVER[f.key]}</>}</div>
   <p className={s.formatName}>{f.name}</p><p className={s.formatUse}>{f.use}</p>
  </li>)}</ul>
 </div>;
}
