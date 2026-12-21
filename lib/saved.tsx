'use client';
import { useEffect, useState } from 'react';

const KEY = 'vibe-saved';
const read = (): string[] => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; } };
const write = (a: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* storage blocked: the heart just will not stick */ } window.dispatchEvent(new Event('vibe-saved')); };

/** Saved keys look like l:<listing id>, s:<sports event id>, p:<party id>, o:<mall id>. Kept on this device only. */
export function useSaved() {
  const [saved, set] = useState<string[]>([]);
  useEffect(() => { const sync = () => set(read()); sync(); window.addEventListener('vibe-saved', sync); window.addEventListener('storage', sync); return () => { window.removeEventListener('vibe-saved', sync); window.removeEventListener('storage', sync); }; }, []);
  const toggle = (k: string) => { const cur = read(); write(cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]); };
  return { saved, has: (k: string) => saved.includes(k), toggle };
}

export function Heart({ k, name }: { k: string; name: string }) {
  const { has, toggle } = useSaved();
  const on = has(k);
  return <button type="button" className={`heart ${on ? 'on' : ''}`} aria-pressed={on} aria-label={on ? `Remove ${name} from My list` : `Save ${name} to My list`} onClick={() => toggle(k)}>{on ? '♥ Saved' : '♡ Save'}</button>;
}

export const mapsUrl = (...parts: string[]) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.filter(Boolean).join(', '))}`;
export function MapsLink({ parts, label = 'Open in Maps' }: { parts: string[]; label?: string }) {
  return <a className="chipbtn" href={mapsUrl(...parts)} target="_blank" rel="noopener">{label}</a>;
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const ymd = (d: string) => d.replace(/-/g, '');
const addDay = (d: string) => { const x = new Date(`${d}T12:00:00`); x.setDate(x.getDate() + 1); return x.toLocaleDateString('en-CA'); };
/** "9 PM" or "11:30 PM" to HHMMSS, or null when the time is not a clock time. */
const clock = (t?: string) => { const m = t?.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i); if (!m) return null; let h = Number(m[1]) % 12; if (m[3].toUpperCase() === 'PM') h += 12; return `${String(h).padStart(2, '0')}${m[2] ?? '00'}00`; };

export type CalEvent = { id: string; title: string; start: string; end?: string; time?: string; where?: string; note?: string; url?: string };
export function icsText(e: CalEvent) {
  const t = clock(e.time);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', "PRODID:-//What's the Vibe//EN", 'BEGIN:VEVENT', `UID:${e.id}@whats-the-vibe`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `SUMMARY:${esc(e.title)}`];
  if (t) { const h = Number(t.slice(0, 2)); lines.push(`DTSTART:${ymd(e.start)}T${t}`, `DTEND:${ymd(e.start)}T${String(Math.min(h + 2, 23)).padStart(2, '0')}${t.slice(2)}`); }
  else lines.push(`DTSTART;VALUE=DATE:${ymd(e.start)}`, `DTEND;VALUE=DATE:${ymd(addDay(e.end ?? e.start))}`);
  if (e.where) lines.push(`LOCATION:${esc(e.where)}`);
  const desc = [e.note, e.url].filter(Boolean).join('\n'); if (desc) lines.push(`DESCRIPTION:${esc(desc)}`);
  lines.push('END:VEVENT', 'END:VCALENDAR');
  return lines.join('\r\n');
}
export function AddToCal({ e }: { e: CalEvent }) {
  const go = () => {
    const url = URL.createObjectURL(new Blob([icsText(e)], { type: 'text/calendar' }));
    const a = document.createElement('a'); a.href = url; a.download = `${e.id}.ics`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <button type="button" className="chipbtn" onClick={go}>Add to calendar</button>;
}
