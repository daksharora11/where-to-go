'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Listing, Score } from './planner';
import { Cover } from './art';
import { localityOf } from './localities';
import { ratingOf, priceLevel, type Rating } from './reviews';
import { PulsePill } from './pulse-ui';

export function Nav() {
  const p = usePathname();
  const tabs = [['/', 'Tonight'], ['/live/', 'Live'], ['/buzz/', 'Buzz'], ['/explore/', 'Explore'], ['/plan/', 'Plan']];
  return <nav aria-label="Main">{tabs.map(([h, t]) => <Link key={h} href={h} className={p.replace(/\/?$/, '/') === h ? 'on' : ''}>{t}</Link>)}</nav>;
}
export const price = (l: Listing) => (l.price_from === null ? 'Price not listed' : l.price_from === 0 ? 'Free' : `From $${l.price_from}`);
export function Stars({ r, big = false }: { r: Rating | null; big?: boolean }) {
  if (!r) return <span className="stars"><span className="tag">New</span></span>;
  return <span className={`stars ${big ? 'big' : ''}`}><b>★ {r.value.toFixed(1)}</b><span>({r.count})</span>{r.sample && <i className="tag sample">Sample</i>}</span>;
}
/** One venue or party: a picture, the name, where it is, price and rating. */
export function Row({ l, s, href, showLoc = true }: { l: Listing; s?: Score; i?: number; href?: string; showLoc?: boolean }) {
  const date = l.event_date ? new Date(`${l.event_date}T12:00:00`).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }) : '';
  const where = l.kind === 'event' ? l.city : showLoc ? localityOf(l).name : l.type;
  const bits = [where, priceLevel(l) || price(l), date, l.music].filter(Boolean);
  return (
    <Link className="row vrow" href={href ?? `/place/?id=${l.id}`}>
      <Cover l={l} className="thumb" />
      <span className="vbody">
        <span className="big name">{l.name}</span>
        <span className="sub">{bits.join(' · ')}</span>
        {l.kind === 'place' ? <span className="stars"><Stars r={ratingOf(l, s)} /><PulsePill l={l} /></span> : <span className="stars"><span className="tag">{l.adult_only ? '19+ party' : 'Event'}</span></span>}
      </span>
      <span className="chev" aria-hidden="true">›</span>
    </Link>
  );
}
export function Chips({ options, value, onPick, label }: { options: readonly string[]; value: string; onPick: (v: string) => void; label: string }) {
  return (
    <fieldset><legend>{label}</legend><div className="chips">
      {options.map((o) => <button type="button" key={o} className={`chip ${value === o ? 'on' : ''}`} aria-pressed={value === o} onClick={() => onPick(o)}>{o}</button>)}
    </div></fieldset>
  );
}
