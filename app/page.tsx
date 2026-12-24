import type { Metadata } from 'next';
import fs from 'node:fs';
import path from 'node:path';
import type { BuildingFrame } from '@/content/projects';
import { preload } from 'react-dom';
import Home from '@/components/landing/Home';

// The landing's own title and link preview: its headline. The other pages without a preview keep the general one in layout.tsx.
export const metadata: Metadata = {
 title: 'We turn real estate projects into digital experiences that sell · residence.tech',
 openGraph: {
  title: 'We turn real estate projects into digital experiences that sell',
  description: 'Powered by three superpowers that rarely come together: technology, marketing and expertise.',
  siteName: 'residence.tech',
  images: ['/landing/poster-en.webp'],
 },
};

// Every second frame of the Sales Gallery's building is enough for the preview's turn.
const readFrames = (project: string): BuildingFrame[] => {
 const manifest = path.join(process.cwd(), 'public/projects', project, 'building/frames.json');
 return fs.existsSync(manifest) ? JSON.parse(fs.readFileSync(manifest, 'utf8')) : [];
};
const everySecond = (frames: BuildingFrame[]) => frames.filter((_, i) => i % 2 === 0).map(f => f.src);
// The apartment turntable (HaBaron Hirsh apt 28, type E: its web GLB e-r93 in model-viewer, 72 frames 5° apart, RESID-97).
const readSpin = (): string[] => {
 const manifest = path.join(process.cwd(), 'public/landing/spin-baron-e72/spin.json');
 return fs.existsSync(manifest) ? (JSON.parse(fs.readFileSync(manifest, 'utf8')) as { src: string }[]).map(f => f.src) : [];
};
// HaBaron Hirsh 1-3-5's drone turn (every second view of the page's hero, from its opening view), for What you get
const readBaronTurn = (): string[] => {
 const manifest = path.join(process.cwd(), 'public/landing/baron-turn/frames.json');
 return fs.existsSync(manifest) ? (JSON.parse(fs.readFileSync(manifest, 'utf8')) as { src: string }[]).map(f => f.src) : [];
};
// Rua da Lapa's (Porto) 360-view orbit (one view a degree): every 10th view, with each view's sky colour for the band above the tower
const readTower = (): { frames: string[]; skies: string[] } => {
 const manifest = path.join(process.cwd(), 'public/projects/rua-da-lapa/orbit-s13-360/frames.json');
 if (!fs.existsSync(manifest)) return { frames: [], skies: [] };
 const views = (JSON.parse(fs.readFileSync(manifest, 'utf8')) as { frames: { src: string; sky?: string }[] }).frames.filter((_, i) => i % 10 === 0);
 return { frames: views.map(v => v.src), skies: views.map(v => v.sky ?? '#8aa7c6') };
};
export default function Page() {
 // The display face sets the first screen: fetch it with the HTML, not after the CSS.
 preload('/fonts/archivo-var-latin.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
 return <Home buildingFrames={everySecond(readFrames('building-preview'))} penthouseFrames={everySecond(readFrames('afk-urban-comfort'))} heritageFrames={everySecond(readFrames('borges-15'))} spinFrames={readSpin()} tower={readTower()} baronTurn={readBaronTurn()} />;
}
