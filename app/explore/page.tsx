'use client';
import { useState } from 'react';
import { useListings, useAdult } from '@/lib/supabase';
import { AREAS } from '@/lib/planner';
import { Chips, Row } from '@/lib/ui';

export default function Explore() {
  const { list, scores, loading, error } = useListings();
  const [adult] = useAdult();
  const [area, setArea] = useState('Any');
  const [type, setType] = useState('Any');
  const [max, setMax] = useState('Any');
  const [kind, setKind] = useState('Any');
  const today = new Date().toLocaleDateString('en-CA');
  const shown = list.filter((l) => (adult || !l.adult_only) && (!l.event_date || l.event_date >= today) &&
    (area === 'Any' || l.city === area) && (type === 'Any' || l.type === type) && (kind === 'Any' || l.kind === (kind === 'Events' ? 'event' : 'place')) &&
    (max === 'Any' || (l.price_from !== null && l.price_from <= Number(max.slice(1)))));
  return (<>
    <h1>Explore</h1>
    <Chips label="Show" options={['Any', 'Places', 'Events']} value={kind} onPick={setKind} />
    <Chips label="Area" options={['Any', ...AREAS]} value={area} onPick={setArea} />
    <Chips label="Doing" options={['Any', 'Food', 'Activity', 'Night out', 'Shop']} value={type} onPick={setType} />
    <Chips label="Listed price up to" options={['Any', '$15', '$30', '$60']} value={max} onPick={setMax} />
    {loading && <p>Loading...</p>}{error && <p role="alert">{error}</p>}
    {!loading && !error && !shown.length && <p>Nothing matches. Try loosening a filter.</p>}
    {shown.map((l, i) => <Row key={l.id} l={l} s={scores[l.id]} i={i} />)}
  </>);
}
