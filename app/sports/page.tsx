'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useListings, useAdult } from '@/lib/supabase';
import { AREAS } from '@/lib/planner';
import { Chips, Row } from '@/lib/ui';
import { SportArt } from '@/lib/art';
import { Heart, MapsLink, AddToCal } from '@/lib/saved';
import { SPORTS, sportsOf } from '@/lib/sports';
import { SPORT_EVENTS, SPORTS_CHECKED } from '@/lib/sports-events';

const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
const KINDS = ['Any', 'Tournament', 'League', 'Drop-in', 'Watch', 'Free'];

export default function Sports() {
  const { list, scores, loading, error } = useListings();
  const [adult] = useAdult();
  const [sport, setSport] = useState('Any');
  const [area, setArea] = useState('Any');
  const [kind, setKind] = useState('Any');
  const today = new Date().toLocaleDateString('en-CA');
  const live = SPORT_EVENTS.filter((e) => (e.end ?? e.start) >= today);
  const events = live.filter((e) => (sport === 'Any' || e.sports.includes(sport)) && (area === 'Any' || e.city === area) && (kind === 'Any' || e.kind === kind))
    .sort((a, b) => a.start.localeCompare(b.start) || a.name.localeCompare(b.name));
  const venues = list.filter((l) => (adult || !l.adult_only) && (area === 'Any' || l.city === area)).map((l) => ({ l, s: sportsOf(l) })).filter((x) => x.s.length && (sport === 'Any' || x.s.includes(sport)));
  const count = (id: string) => list.filter((l) => sportsOf(l).includes(id)).length + live.filter((e) => e.sports.includes(id)).length;
  const range = (e: (typeof events)[number]) => e.end && e.end !== e.start ? (e.start <= today ? `Until ${fmt(e.end)}` : `${fmt(e.start)} to ${fmt(e.end)}`) : fmt(e.start);
  return (<>
    <h1>Sports &amp; outdoors</h1>
    <p className="sub">Real tournaments, leagues, drop-ins and places to play around the GTA. Last checked {fmt(SPORTS_CHECKED)}.</p>
    <div className="cats">
      {SPORTS.map((s) => (
        <button type="button" key={s.id} className={`cat ${sport === s.id ? 'on' : ''}`} aria-pressed={sport === s.id} onClick={() => setSport(sport === s.id ? 'Any' : s.id)}>
          <SportArt sport={s.id} hue={s.hue} className="catart" />
          <span className="catbar"><span className="big">{s.label}</span><span>{count(s.id)} to try</span></span>
        </button>
      ))}
    </div>
    <Chips label="City" options={['Any', ...AREAS]} value={area} onPick={setArea} />
    <Chips label="Type" options={KINDS} value={kind} onPick={setKind} />
    <h2>Events and leagues</h2>
    {!events.length && <p>Nothing listed for this filter yet. <Link href="/post/"><u>Post a game or tournament</u></Link>.</p>}
    <div className="fixtures">
      {events.map((e) => { const sp = SPORTS.find((s) => s.id === e.sports[0])!; return (
        <article key={e.id} id={e.id} className="fixture">
          <SportArt sport={e.sports[0]} hue={sp.hue} className="fart" />
          <div className="fbody">
            <span className="big name">{e.name}</span>
            <span className="sub">{range(e)}{e.time ? ` · ${e.time}` : ''} · {e.venue}, {e.city}</span>
            <span className="sub">{e.kind} · {e.who}{e.fee ? ` · ${e.fee}` : ''}</span>
            <span>{e.note}</span>
            <span className="actions"><Heart k={`s:${e.id}`} name={e.name} /><AddToCal e={{ id: e.id, title: e.name, start: e.start < today ? today : e.start, end: e.end, time: e.time && /\d/.test(e.time) ? e.time : undefined, where: `${e.venue}, ${e.city}`, note: e.note, url: e.url }} /><MapsLink parts={[e.venue.replace(/\s*\(.*\)/, ''), e.city, 'Ontario']} /></span>
            <span className="sub"><a href={e.url} target="_blank" rel="noopener"><u>Details and sign-up</u></a> · via {e.source}</span>
          </div>
        </article>); })}
    </div>
    <p className="sub">Dates and prices come from the organisers&apos; own pages and can change. Confirm on the linked page before you go.</p>
    <h2>Places to play</h2>
    {loading && <p>Loading...</p>}{error && <p role="alert">{error}</p>}
    {!loading && !error && !venues.length && <p>No venues match yet. Try Any sport, or check back as more places are added.</p>}
    {venues.map(({ l }) => <Row key={l.id} l={l} s={scores[l.id]} />)}
  </>);
}
