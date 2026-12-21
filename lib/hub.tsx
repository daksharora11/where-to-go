'use client';
import Link from 'next/link';
import { Cover, LocalityArt } from './art';
import type { Locality } from './localities';

type Art = { id: string; name: string; type: 'Food' | 'Activity' | 'Night out' | 'Shop'; kind: 'place' | 'event'; music?: string };
export const CATS: { id: string; label: string; unit: string; art: Art }[] = [
  { id: 'Food', label: 'Food', unit: 'places', art: { id: 'cat-food', name: 'Noodle bowl', type: 'Food', kind: 'place' } },
  { id: 'Activity', label: 'Things to do', unit: 'places', art: { id: 'cat-act', name: 'Bowling', type: 'Activity', kind: 'place' } },
  { id: 'Night out', label: 'Night out', unit: 'places', art: { id: 'cat-night', name: 'Dance floor', type: 'Night out', kind: 'place' } },
  { id: 'Shop', label: 'Shopping', unit: 'places', art: { id: 'cat-shop', name: 'Shopping bags', type: 'Shop', kind: 'place' } },
  { id: 'Parties', label: 'Parties', unit: 'parties', art: { id: 'cat-party', name: 'Party night', type: 'Night out', kind: 'event', music: 'Open format' } },
];

/** Big picture tiles, one per kind of outing. Pass onPick to filter in place, or href to link to Explore. */
export function CategoryTiles({ counts, value, onPick, href }: { counts: Record<string, number>; value?: string; onPick?: (id: string) => void; href?: (id: string) => string }) {
  return (
    <div className="cats">
      {CATS.map((c) => {
        const body = (<>
          <Cover l={c.art} wide className="catart" />
          <span className="catbar"><span className="big">{c.label}</span><span>{counts[c.id] ?? 0} {c.unit}</span></span>
        </>);
        const cls = `cat ${c.id === 'Parties' ? 'wide' : ''} ${value === c.id ? 'on' : ''}`;
        return href ? <Link key={c.id} className={cls} href={href(c.id)}>{body}</Link>
          : <button type="button" key={c.id} className={cls} aria-pressed={value === c.id} onClick={() => onPick?.(c.id)}>{body}</button>;
      })}
    </div>
  );
}

/** A neighbourhood card: picture, name, city and how many places. */
export function LocalityCard({ loc, count, on, onPick, href }: { loc: Locality; count: number; on?: boolean; onPick?: () => void; href?: string }) {
  const body = (<>
    <LocalityArt loc={loc} className="locart" />
    <span className="locname">{loc.name}</span>
    <span className="sub">{loc.city} · {count} {count === 1 ? 'place' : 'places'}</span>
  </>);
  return href ? <Link className={`loc ${on ? 'on' : ''}`} href={href}>{body}</Link>
    : <button type="button" className={`loc ${on ? 'on' : ''}`} aria-pressed={on} onClick={onPick}>{body}</button>;
}
