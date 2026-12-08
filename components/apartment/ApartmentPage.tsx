'use client';
import { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Box, Images, LayoutPanelLeft, Play } from 'lucide-react';
import MediaPanel, { type MediaTab, type Spec } from '@/components/building/MediaPanel';
import PlanLightbox from '@/components/building/PlanLightbox';
import LanguageSwitch from '@/components/LanguageSwitch';
import SegmentedControl from '@/components/building/SegmentedControl';
import { explorerText } from '@/components/building/strings';
import es from '@/components/building/explorer.module.css';
import { localizeResidence } from '@/content/projects';
import Downloads from './Downloads';
import FilmCuts from './FilmCuts';
import AboutStory, { ScrollCue } from './AboutStory';
import { brandVars, filmCuts, textIn, toMedia, toResidence, type ApartmentPageData } from '@/content/apartment-page';
import { setPageLangs, useLang } from '@/lib/i18n';
import s from '@/components/habaron/habaron.module.css';

const TABS: { value: MediaTab; icon: typeof Play }[] = [
 { value: 'film', icon: Play }, { value: 'plan', icon: LayoutPanelLeft }, { value: 'images', icon: Images }, { value: 'model', icon: Box },
];
// A page without a film or a 3D model (images + plan only, e.g. Zemach GAN5) hides those tabs.
// No About tab and no credit / disclaimer footer on the card (user 2026-11-08, Paros villa): About is the story below
// the card (AboutStory, reached by scrolling or the cue), on every apartment page.

// One finished pipeline apartment, laid out like the HaBaron Hirsh 1 page (components/habaron) but driven by page.json.
// Colours: the client's `brand` from page.json (hex values, written as one rule for the shell and its portals: the plan
// lightbox lives outside the shell), or a [data-theme] block in explorer.module.css; else the Sales Gallery's colours.
export default function ApartmentPage({ data }: { data: ApartmentPageData }) {
 setPageLangs(data.langs);
 useEffect(() => () => setPageLangs(null), []);
 const lang = useLang();
 const t = explorerText[lang];
 const residence = useMemo(() => toResidence(data), [data]);
 const home = useMemo(() => localizeResidence(residence, lang), [residence, lang]);
 // The film switcher (page.json media.films): which cut plays; one the viewer picks starts playing.
 const cuts = useMemo(() => filmCuts(data), [data]);
 const [cut, setCut] = useState({ id: cuts[0]?.id ?? 'film', picked: false });
 const aspect = cuts.find(c => c.id === cut.id)?.aspect ?? '16:9';
 const media = useMemo(() => toMedia(data, lang, cut.id, cut.picked), [data, lang, cut]);
 const [tab, setTab] = useState<MediaTab>(data.media.film ? 'film' : 'images');
 const [img, setImg] = useState(0);
 const imgDesc = tab === 'images' ? media.images[img]?.desc : undefined; // the image's sentence, under the gallery (BARON captions)
 const [planOpen, setPlanOpen] = useState(false);
 const b = data.building;
 const name = textIn(b.name, lang);
 const vars = Object.entries(brandVars(data.brand));
 const brandCss = vars.length ? `:is(.${es.shell}[data-single], html[data-brand] :is(.${es.lightbox}, .${es.lightboxOverlay}, .${es.pickerContent})) { ${vars.map(([k, v]) => `${k}: ${v};`).join(' ')} }`
  + (data.brand?.mark ? ` .${es.shell}[data-single] .${es.panel} { box-shadow: 0 0 0 1px var(--hairline), var(--shadow-soft), inset 0 4px 0 var(--mark); }` : '') : '';

 // The lightbox is a portal outside the shell, so <html> carries the theme as well.
 useEffect(() => {
  const root = document.documentElement;
  if (data.theme) root.setAttribute('data-theme', data.theme);
  if (brandCss) root.setAttribute('data-brand', '');
  return () => { root.removeAttribute('data-theme'); root.removeAttribute('data-brand'); };
 }, [data.theme, brandCss]);
 useEffect(() => { document.title = `${home.shortTitle} · ${name}`; }, [home.shortTitle, name]);

 const specs: Spec[] = home.exposure ? [{ key: 'exposure', label: t.specs.exposure, value: home.exposure }] : [];

 return <MotionConfig reducedMotion="user"><div className={es.shell} data-theme={data.theme} data-single><div className={es.frame} data-focus>
  <main>
   <section className={es.explorer} aria-label={home.title}>
    <div className={es.grid}>
     <aside className={es.panel} aria-label={home.title}>
      <div className={es.head}>
       <div className={es.headText}>
        {b.logos?.length ? <span className={s.logos}>{b.logos.map(l => <img key={l.alt} src={l.src} alt={l.alt} width={l.w} height={l.h} className={s.logo} />)}</span> : null}
        <h1 className={es.title}>{home.shortTitle}</h1>
        <p className={es.titleMeta}>{name}</p>
       </div>
       {home.label && <div className={es.headAside}><span className={es.aptTag}>{home.label}</span></div>}
      </div>
      <dl className={es.facts}>
       <div><dt>{t.rooms}</dt><dd className={es.factNumber}>{home.rooms}</dd></div>
       <div><dt>{t.floor}</dt><dd className={es.factWord}>{textIn(data.home.floor, lang)}</dd></div>
       <div><dt>{t.interior}</dt><dd className={es.factNumber}>{home.area}<span className={es.factUnit}>{t.sqm}</span></dd></div>
       {home.outdoorArea > 0 && <div><dt>{t.outdoor}</dt><dd className={es.factWord}>{home.outdoor}<span className={es.factUnit}>{home.outdoorArea} {t.sqm}</span></dd></div>}
       <div className={es.factPrice}><dt>{t.price}</dt><dd className={es.factWord}>{t.onRequest}</dd></div>
      </dl>
      <div className={es.tabs}>
       <SegmentedControl id="media" label={t.homePreview} role="tablist" controls="apartment-preview" fill value={tab} onChange={setTab} options={TABS.filter(o => o.value === 'film' ? cuts.length > 0 : o.value === 'model' ? Boolean(data.media.model) : true).map(o => ({ ...o, label: t.tabs[o.value] }))} />
      </div>
      <div className={es.mediaWrap} data-tab={tab} data-cuts={tab === 'film' && cuts.length > 1 ? '' : undefined} data-aspect={tab === 'film' && aspect === '9:16' ? 'portrait' : undefined}>
       {tab === 'film' && cuts.length > 1 && <FilmCuts cuts={cuts} value={cut.id} lang={lang} onChange={id => setCut({ id, picked: true })} />}
       <MediaPanel tab={tab} residence={home} media={media} specs={specs} onExpandPlan={() => setPlanOpen(true)} onImage={setImg} />
      </div>
      {imgDesc && <p className={s.imageDesc} aria-live="polite">{imgDesc}</p>}
      {(data.downloads || data.langs.length > 1) && <div className={s.agentCol}>
       {data.downloads && <Downloads data={data} lang={lang} />}
       {data.langs.length > 1 && <LanguageSwitch id="apt-lang" className={s.lang} />}
      </div>}
     </aside>
    </div>
    <ScrollCue lang={lang} />
   </section>
   <AboutStory data={data} home={home} lang={lang} />
  </main>
  {brandCss && <style>{brandCss}</style>}
  <PlanLightbox open={planOpen} onOpenChange={setPlanOpen} src={home.plan} title={t.floorPlanOf(home.shortTitle)} />
 </div></div></MotionConfig>;
}
