'use client';
import { useEffect, useRef, useState } from 'react';
import { SportArt, LocalityArt } from './art';

const KEY = 'vibe-tour';
const STEPS = [
  { title: 'Pick your vibe', text: 'Tell us who you are going with and what you feel like. Date night, friends, something chill or a big night out.', art: () => <SportArt sport="basketball" hue={['#FF3D9A', '#8B5CFF']} className="tart" /> },
  { title: 'See what is busy right now', text: 'Check crowds at malls, venues and parties before you leave the house. Numbers marked Sample are made up for this demo.', art: () => <LocalityArt loc={{ id: 'tour-mall', name: 'Mall', city: 'Mississauga', kind: 'mall', blurb: '' }} className="tart" /> },
  { title: 'Get a plan in one tap', text: 'We build a night for you, with the weather, travel time and crowd in mind. Save anything you like to My list.', art: () => <SportArt sport="skating" hue={['#0987A0', '#35E0FF']} className="tart" /> },
];

/** Shows once on a first visit. Open it again with the "show intro" event, for example from Profile. */
export function Tour() {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let seen = false; try { seen = localStorage.getItem(KEY) === 'done'; } catch { /* treat as unseen */ }
    if (!seen) setOpen(true);
    const again = () => { setI(0); setOpen(true); };
    window.addEventListener('vibe-tour', again); return () => window.removeEventListener('vibe-tour', again);
  }, []);
  useEffect(() => { if (open) btn.current?.focus(); }, [open, i]);
  const close = () => { setOpen(false); try { localStorage.setItem(KEY, 'done'); } catch { /* ignore */ } };
  if (!open) return null;
  const s = STEPS[i], last = i === STEPS.length - 1;
  return (
    <div className="tour" role="dialog" aria-modal="true" aria-label="Welcome" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <div className="tourcard">
        {s.art()}
        <div className="tbody">
          <div className="tdots" aria-hidden="true">{STEPS.map((_, n) => <i key={n} className={n === i ? 'on' : ''} />)}</div>
          <h2 style={{ margin: 0 }}>{s.title}</h2>
          <p style={{ margin: 0 }}>{s.text}</p>
          <div className="trow">
            <button type="button" className="link" onClick={close}>Skip</button>
            <button type="button" ref={btn} className="btn" onClick={() => (last ? close() : setI(i + 1))}>{last ? 'Start exploring' : 'Next'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
export const showTour = () => window.dispatchEvent(new Event('vibe-tour'));
