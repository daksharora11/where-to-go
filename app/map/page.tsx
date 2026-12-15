'use client';
import 'maplibre-gl/dist/maplibre-gl.css';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { OUTLETS } from '@/lib/demo';
import { useLive, CROWD } from '@/lib/live';
import { Meter, Tag } from '@/lib/live-ui';

// Coordinates from OpenStreetMap.
const AT: Record<string, [number, number]> = {
  'vaughan-mills': [-79.5383, 43.8255], tpo: [-79.8355, 43.574], 'square-one': [-79.6437, 43.5926],
  yorkdale: [-79.4523, 43.7256], eaton: [-79.3808, 43.6541], bramalea: [-79.7226, 43.7156],
};
const COLOUR = ['#6b6480', '#35E0FF', '#C6FF3D', '#8B5CFF', '#FF8A3D', '#FF3D9A'];
const hexagon = ([lng, lat]: [number, number], km: number) => [Array.from({ length: 7 }, (_, i) => {
  const a = (i * Math.PI) / 3;
  return [lng + (km / 80.4) * Math.cos(a), lat + (km / 111) * Math.sin(a)];
})];

export default function MapPage() {
  const live = useLive();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<import('maplibre-gl').Map | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [picked, setPicked] = useState('');

  const spots = OUTLETS.map((o) => ({ o, l: live.get(`shop:${o.id}`) }));
  const columns = {
    type: 'FeatureCollection' as const,
    features: spots.map(({ o, l }) => {
      const crowd = l?.crowd ? Math.round(l.crowd) : 0;
      return { type: 'Feature' as const, properties: { id: o.id, height: 300 + crowd * 1600, colour: COLOUR[crowd] },
        geometry: { type: 'Polygon' as const, coordinates: hexagon(AT[o.id], 0.9) } };
    }),
  };
  const data = JSON.stringify(columns);

  useEffect(() => {
    let gone = false;
    import('maplibre-gl').then(({ default: gl }) => {
      if (gone || !box.current) return;
      const m = new gl.Map({ container: box.current, style: 'https://tiles.openfreemap.org/styles/dark', bounds: [[-79.86, 43.56], [-79.36, 43.84]], fitBoundsOptions: { padding: 40 }, pitch: 55, bearing: -15, attributionControl: { compact: true } });
      map.current = m;
      m.addControl(new gl.NavigationControl({ visualizePitch: true }));
      for (const o of OUTLETS) {
        const el = document.createElement('button');
        el.className = 'pin'; el.textContent = o.name; el.onclick = () => setPicked(o.id);
        new gl.Marker({ element: el, anchor: 'top' }).setLngLat(AT[o.id]).addTo(m);
      }
      m.on('load', () => {
        m.addSource('spots', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        m.addLayer({ id: 'spots', type: 'fill-extrusion', source: 'spots', paint: { 'fill-extrusion-color': ['get', 'colour'], 'fill-extrusion-height': ['get', 'height'], 'fill-extrusion-opacity': 0.9 } });
        m.on('click', 'spots', (e) => setPicked(String(e.features?.[0]?.properties.id ?? '')));
        setState('ready');
      });
      m.on('error', () => setState((s) => (s === 'ready' ? s : 'failed')));
    }).catch(() => setState('failed'));
    return () => { gone = true; map.current?.remove(); map.current = null; };
  }, []);
  useEffect(() => {
    if (state !== 'ready') return;
    (map.current?.getSource('spots') as import('maplibre-gl').GeoJSONSource | undefined)?.setData(JSON.parse(data));
  }, [data, state]);

  const sorted = [...spots].sort((a, b) => (b.l?.crowd ?? 0) - (a.l?.crowd ?? 0));
  const chosen = spots.find((s) => s.o.id === picked);
  return (<>
    <h1>Busy map</h1>
    <p className="sub">Taller and warmer means busier. Drag to move, use two fingers or right-drag to tilt and turn.</p>
    <div className="map" ref={box} aria-label="3D map of how busy each shopping spot is. The same information is listed below." />
    {state === 'loading' && <p className="sub">Loading map...</p>}
    {state === 'failed' && <p role="status">The map could not load on this device. The list below has the same information.</p>}
    <div className="legend"><span><i style={{ background: COLOUR[0] }} />Closed or no reports</span>{[1, 2, 3, 4, 5].map((i) => <span key={i}><i style={{ background: COLOUR[i] }} />{CROWD[i]}</span>)}</div>
    {chosen && <Link className="card" href={`/spot/?id=shop:${chosen.o.id}`}><span className="cardtop"><span className="big name">{chosen.o.name}</span><Tag l={chosen.l} /></span><u>Open and vote</u></Link>}
    <h2>Busiest first</h2>
    {sorted.map(({ o, l }) => (<button key={o.id} className="card spotrow" onClick={() => { setPicked(o.id); map.current?.flyTo({ center: AT[o.id], zoom: 10.6 }); }}>
      <span className="cardtop"><b>{o.name}</b><Tag l={l} /></span>
      <Meter label="Crowd" value={l?.crowd ?? null} text={l?.crowd ? CROWD[Math.round(l.crowd)] : '-'} />
    </button>))}
  </>);
}
