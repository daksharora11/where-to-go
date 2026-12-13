'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { useListings, useAdult } from '@/lib/supabase';
import type { Listing } from '@/lib/planner';
import { Row } from '@/lib/ui';

const MODES: Record<string, [string, (l: Listing) => boolean, string]> = {
  date: ['Date', (l) => l.good_for.includes('Date'), 'Works well for two.'],
  friends: ['Friends', (l) => l.good_for.includes('Friends'), 'Good with a group.'],
  chill: ['Chill', (l) => l.moods.includes('Chill'), 'Low-key and easy to talk.'],
  big: ['Go Big', (l) => l.moods.includes('Hype'), 'High energy.'],
  cheap: ['Cheap', (l) => l.price_from !== null && l.price_from <= 20, 'Listed at $20 or less.'],
};
function Quick() {
  const [title, test, why] = MODES[useSearchParams().get('v') ?? 'date'] ?? MODES.date;
  const { list, scores, loading, error } = useListings();
  const [adult] = useAdult();
  const picks = list.filter((l) => test(l) && (adult || !l.adult_only)).sort((a, b) => (scores[b.id]?.score ?? 0) - (scores[a.id]?.score ?? 0)).slice(0, 5);
  return (<>
    <h1>{title}</h1><p>{why}</p>
    {loading && <p>Loading...</p>}{error && <p role="alert">{error}</p>}
    {!loading && !error && !picks.length && <p>Nothing here yet.</p>}
    {picks.map((l, i) => <Row key={l.id} l={l} s={scores[l.id]} i={i} />)}
    <Link className="btn" href="/plan/">Build a full plan</Link>
  </>);
}
export default function Page() { return <Suspense><Quick /></Suspense>; }
