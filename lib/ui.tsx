'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Listing, Score } from './planner';

export function Nav() {
  const p = usePathname();
  const tabs = [['/', 'Tonight'], ['/live/', 'Live'], ['/buzz/', 'Buzz'], ['/explore/', 'Explore'], ['/plan/', 'Plan']];
  return <nav aria-label="Main">{tabs.map(([h, t]) => <Link key={h} href={h} className={p.replace(/\/?$/, '/') === h ? 'on' : ''}>{t}</Link>)}</nav>;
}
export const price = (l: Listing) => (l.price_from === null ? 'Price not listed' : l.price_from === 0 ? 'Free' : `From $${l.price_from}`);
export function Row({ l, s, i, href }: { l: Listing; s?: Score; i: number; href?: string }) {
  return (
    <Link className="row" href={href ?? `/place/?id=${l.id}`}>
      <span className={`sw ${['pink', 'cyan', 'violet'][i % 3]}`}>{String(i + 1).padStart(2, '0')}</span>
      <span><span className="big name">{l.name}</span><span className="sub">{l.city} · {price(l)}{l.event_date ? ` · ${new Date(`${l.event_date}T12:00:00`).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })}` : ''}{l.music ? ` · ${l.music}` : ''}</span></span>
      <span className="big score">{s?.score ?? 'New'}</span>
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
