'use client';
import type { Listing } from './planner';
import { placePulse, dayCurve, hourLabel, CROWD_WORD } from './pulse';
import { Meter } from './live-ui';
import { lineText } from './live';
import { torontoNow } from './demo';

/** A small "Busy now" label for a list row. Sample data, and only for places (not parties). */
export function PulsePill({ l }: { l: Listing }) {
  const p = l.kind === 'place' ? placePulse(l) : null;
  if (!p) return null;
  if (!p.open) return <span className="pulse off"><i />Likely closed</span>;
  return <span className={`pulse c${p.crowd}`}><i />{CROWD_WORD[p.crowd!]} now</span>;
}

/** The "right now" box on a place page, with a typical-day chart. Pretend numbers, labelled as sample. */
export function PulseCard({ l }: { l: Listing }) {
  const p = placePulse(l);
  if (!p) return null;
  const curve = dayCurve(l), nowH = torontoNow().getHours();
  return (<>
    <h2>Right now</h2>
    <div className="box">
      <span className="cardtop"><b>{p.open ? `${CROWD_WORD[p.crowd!]} · ${p.trend.toLowerCase()}` : 'Likely closed right now'}</b><span className="tag sample">Sample</span></span>
      {p.open && <>
        <Meter label="Crowd" value={p.crowd} text={CROWD_WORD[p.crowd!]} />
        <Meter label="Vibe" value={p.vibe} />
        <div className="line"><span>{l.type === 'Shop' ? 'Checkout line' : 'Wait'}</span><b>{lineText(p.wait)}</b></div>
        <span className="sub">{p.reports} reports · updated {p.minutes} min ago</span></>}
      {p.best && <span>{p.open ? 'Quietest from now' : 'Quietest time when open'}: around <b>{p.best}</b>.</span>}
      <div className="day" role="img" aria-label="Typical crowd by hour">
        {curve.map(({ h, c }) => <span key={h} className={`dbar ${h === nowH ? 'now' : ''}`}><i style={{ height: `${c * 18}%` }} /><em>{h % 3 === 0 ? hourLabel(h).replace(' ', '').toLowerCase() : ''}</em></span>)}
      </div>
      <span className="sub">Typical day today. The tall bars are the busy hours.</span>
    </div>
  </>);
}
