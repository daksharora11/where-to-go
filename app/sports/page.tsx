'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useListings, useAdult } from '@/lib/supabase';
import { AREAS } from '@/lib/planner';
import { Chips, Row } from '@/lib/ui';
import { SportArt } from '@/lib/art';
import { SPORTS, sportsOf, sampleFixtures } from '@/lib/sports';

const when = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });

export default function Sports() {
  const { list, scores, loading, error } = useListings();
  const [adult] = useAdult();
  const [sport, setSport] = useState('Any');
  const [area, setArea] = useState('Any');
  const today = new Date().toLocaleDateString('en-CA');
  const fixtures = sampleFixtures().filter((f) => f.date >= today && (sport === 'Any' || f.sport === sport) && (area === 'Any' || f.city === area));
  const venues = list.filter((l) => (adult || !l.adult_only) && (area === 'Any' || l.city === area)).map((l) => ({ l, s: sportsOf(l) })).filter((x) => x.s.length && (sport === 'Any' || x.s.includes(sport)));
  const count = (id: string) => list.filter((l) => sportsOf(l).includes(id)).length + sampleFixtures().filter((f) => f.sport === id).length;
  return (<>
    <h1>Sports &amp; outdoors</h1>
    <p className="sub">Tournaments, drop-ins and places to play around the GTA.</p>
    <div className="cats">
      {SPORTS.map((s) => (
        <button type="button" key={s.id} className={`cat ${sport === s.id ? 'on' : ''}`} aria-pressed={sport === s.id} onClick={() => setSport(sport === s.id ? 'Any' : s.id)}>
          <SportArt sport={s.id} hue={s.hue} className="catart" />
          <span className="catbar"><span className="big">{s.label}</span><span>{count(s.id)} to try</span></span>
        </button>
      ))}
    </div>
    <Chips label="City" options={['Any', ...AREAS]} value={area} onPick={setArea} />
    <h2>Tournaments and drop-ins</h2>
    {!fixtures.length && <p>Nothing posted for this filter yet. <Link href="/post/"><u>Post a game or tournament</u></Link>.</p>}
    <div className="fixtures">
      {fixtures.map((f) => { const sp = SPORTS.find((s) => s.id === f.sport)!; return (
        <article key={f.id} className="fixture">
          <SportArt sport={f.sport} hue={sp.hue} className="fart" />
          <div className="fbody">
            <span className="big name">{f.name}</span>
            <span className="sub">{when(f.date)} · {f.time} · {f.venue}, {f.city}</span>
            <span className="sub">{f.format} · {f.level} · {f.fee ? `$${f.fee} per team or player` : 'Free'}</span>
            <span>{f.blurb}</span>
            <span><i className="tag sample">Sample</i></span>
          </div>
        </article>); })}
    </div>
    <h2>Places to play</h2>
    {loading && <p>Loading...</p>}{error && <p role="alert">{error}</p>}
    {!loading && !error && !venues.length && <p>No venues match yet. Try Any sport, or check back as more places are added.</p>}
    {venues.map(({ l }) => <Row key={l.id} l={l} s={scores[l.id]} />)}
  </>);
}
