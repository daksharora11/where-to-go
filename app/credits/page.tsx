'use client';
import { PHOTOS, photoPage, photoCredit } from '@/lib/photos';

export default function Credits() {
  const rows = Object.entries(PHOTOS).filter(([k], i, all) => all.findIndex(([, p]) => p.file === PHOTOS[k].file) === i);
  return (<div className="credits">
    <h1>Credits</h1>
    <p>Photos come from Wikimedia Commons and are shared under free licences. Tap a photo name to see the original page and its licence. Where we have no photo, the app shows a drawing.</p>
    <ul>{rows.map(([k, p]) => <li key={p.file}><a href={photoPage(p)} target="_blank" rel="noopener"><u>{p.file.replace(/\.[a-z]+$/i, '')}</u></a><br /><span className="sub">{photoCredit(p)}</span></li>)}</ul>
    <p className="sub">Some places come from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener"><u>OpenStreetMap contributors</u></a>. Weather by <a href="https://open-meteo.com" target="_blank" rel="noopener"><u>Open-Meteo</u></a>.</p>
  </div>);
}
