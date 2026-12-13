'use client';
import Link from 'next/link';
import { useListings, useAdult } from '@/lib/supabase';
import { Row } from '@/lib/ui';

export default function Home() {
  const { list, scores, loading, error } = useListings();
  const [adult] = useAdult();
  const top = list.filter((l) => adult || !l.adult_only).sort((a, b) => (scores[b.id]?.score ?? 0) - (scores[a.id]?.score ?? 0)).slice(0, 4);
  return (<>
    <h1 style={{ fontSize: 64 }}>What&apos;s<br />the vibe?</h1>
    <div className="grid6">
      {[['date', 'Date', 'cyan', 3], ['friends', 'Friends', 'violet', 3], ['chill', 'Chill', 'cyan', 2], ['big', 'Go Big', 'pink', 2], ['cheap', 'Cheap', 'lime', 2]].map(([v, t, c, n]) =>
        <Link key={v} className={`tile big ${c}`} style={{ gridColumn: `span ${n}` }} href={`/quick/?v=${v}`}>{t}</Link>)}
    </div>
    <Link className="btn" href="/plan/">Plan my hangout</Link>
    <h2>Places to try</h2>
    {loading && <p>Loading...</p>}{error && <p role="alert">{error}</p>}
    {top.map((l, i) => <Row key={l.id} l={l} s={scores[l.id]} i={i} />)}
  </>);
}
