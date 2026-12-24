// Asked for together with the page, not one after the other once the scripts run: the opening film's first frame and its lists,
// for the screen it is on (phones held upright have their own film). wide / upright: [film name, first frame, manifest?]
type Film = [string, string, string?];
const UPRIGHT = '(max-width: 760px) and (orientation: portrait)', WIDE = '(min-width: 760.02px), (orientation: landscape)';
export default function ScrollPreload({ wide, upright }: { wide: Film; upright: Film }) {
 return <>{([[WIDE, wide], [UPRIGHT, upright]] as const).flatMap(([media, [film, frame, list]]) => [
  <link key={frame} rel="preload" as="image" media={media} href={frame} fetchPriority="high" />,
  ...[`/projects/scroll/${film}/film.json`, list].filter(Boolean).map(f => <link key={f} rel="preload" as="fetch" crossOrigin="anonymous" media={media} href={f} />)])}</>;
}
