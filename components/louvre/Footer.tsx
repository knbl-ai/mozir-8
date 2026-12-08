// The page's close: the project, the developer, the agent (Beyond Real Estate), what the pictures are, the disclaimer.
import { PROJECT } from './content';
import s from './louvre.module.css';

export default function Footer() {
 return <footer className={`${s.deep} ${s.foot}`}>
  <div className={`${s.wrap} ${s.footGrid}`} data-reveal>
   <div>
    <p className={s.eyebrow}>{PROJECT.district}</p>
    <p className={s.footName} style={{ marginTop: 14 }}>{PROJECT.name}</p>
   </div>
   <dl className={s.footFacts}>
    <div><dt>Location</dt><dd>{PROJECT.island}</dd></div>
    <div><dt>Developer</dt><dd>{PROJECT.developer}</dd></div>
    <div><dt>Presented by</dt><dd>{PROJECT.agent} · <a href={`mailto:${PROJECT.agentMail}`}>{PROJECT.agentMail}</a></dd></div>
   </dl>
  </div>
  <div className={`${s.wrap} ${s.footEnd}`} data-reveal>
   <p className={s.small}>A demonstration page. Pictures and films are our visualisations, made from the developer&apos;s plans and brochure; they are
    not the developer&apos;s material. Areas follow Aldar&apos;s registration sheets for building R-15 and may change. Drive times are the brochure&apos;s,
    or computed on OpenStreetMap roads where marked. Map data © OpenStreetMap contributors.</p>
  </div>
 </footer>;
}
