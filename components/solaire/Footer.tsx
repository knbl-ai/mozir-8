// The page's close: project, address, credits (the architects only as their sheets name them), disclaimer.
// The developer is not named (admin brief).
import { CREDITS, PROJECT } from './content';
import s from './solaire.module.css';

export default function Footer() {
 return <footer className={`${s.deep} ${s.foot}`}>
  <div className={`${s.wrap} ${s.footGrid}`} data-reveal>
   <div>
    <p className={s.eyebrow}>Barbados · the west coast</p>
    <p className={s.footName} style={{ marginTop: 14 }}>{PROJECT.name}</p>
   </div>
   <dl className={s.footFacts}>
    <div><dt>Address</dt><dd>{PROJECT.address}</dd></div>
    {CREDITS.map(([r, n]) => <div key={r}><dt>{r}</dt><dd>{n}</dd></div>)}
   </dl>
  </div>
  <div className={`${s.wrap} ${s.footEnd}`} data-reveal>
   <p className={s.small}>Interior pictures are our visualisations of the suite. Exterior pictures follow the architects&apos; drawings and the project&apos;s renders.
    Areas follow the architects&apos; sheets and may change. Walking times are computed on OpenStreetMap paths. Map data © OpenStreetMap contributors.</p>
  </div>
 </footer>;
}
