'use client';
import { useCallback, useEffect, useState } from 'react';
import { db, configured } from './supabase';
import { DEMO, likelyClosed, sampleParties, seeded, torontoNow, typicalCrowd } from './demo';

export type Live = {
  closed?: boolean; target: string; reports: number; latest: string | null; sample: boolean;
  crowd: number | null; vibe: number | null; line: number | null; parking: number | null; deals: number | null;
  stock: number | null; dj: number | null; value: number | null; sale: string | null; music: string | null; age: string | null; mix: string | null;
};
export const CROWD = ['', 'Empty', 'Quiet', 'Buzzing', 'Busy', 'Packed'];
export const PARKING = ['', 'Full', 'Very tight', 'Some spots', 'Easy', 'Wide open'];
export const DEALS = ['', 'Nothing', 'Weak', 'Okay', 'Good', 'Excellent'];
export const SALES = ['Clearance', 'Storewide % off', 'Buy one get one', 'Doorbusters', 'No real sale'];
export const MUSIC = ['Hip hop', 'Afrobeats', 'Punjabi', 'Top 40', 'House', 'Latin'];
export const AGES = ['19 to 22', '23 to 27', '28 and up'];
export const MIX = ['More women', 'Even', 'More men'];
export const lineText = (m: number | null) => (m === null ? 'Unknown' : m < 3 ? 'No line' : `${Math.round(m)} min`);

export function sampleLive(target: string): Live {
  const now = new Date(), local = torontoNow();
  const r = seeded(`${target}|${local.toDateString()}|${local.getHours()}`);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const score = () => Math.round((2.6 + r() * 2.2) * 10) / 10;
  const crowd = typicalCrowd(target, local.getHours());
  const party = target.startsWith('party:');
  return { target, reports: 3 + Math.floor(r() * 30), latest: new Date(now.getTime() - (2 + r() * 40) * 60000).toISOString(), sample: true,
    crowd, vibe: score(), line: [0, 5, 10, 20, 35][Math.max(0, crowd - 1)], parking: Math.max(1, 6 - crowd), deals: score(), stock: score(),
    dj: score(), value: score(), sale: party ? null : pick(SALES), music: party ? sampleParties().find((p) => `party:${p.id}` === target)?.music ?? pick(MUSIC) : null, age: party ? pick(AGES) : null, mix: party ? pick(MIX) : null };
}

const closedNow = (target: string): Live => ({ closed: true, target, reports: 0, latest: null, sample: false, crowd: null, vibe: null, line: null,
  parking: null, deals: null, stock: null, dj: null, value: null, sale: null, music: null, age: null, mix: null });

/** Real reports from the last hour win. Otherwise sample numbers (marked as such), or nothing. */
export function useLive() {
  const [real, setReal] = useState<Record<string, Live>>({});
  const [ready, setReady] = useState<boolean | null>(null); // false until supabase/phase2.sql has been run
  const [mounted, setMounted] = useState(false); // pages are pre-built, so time-based numbers wait for the browser
  const [, tick] = useState(0);
  const reload = useCallback(async () => {
    setMounted(true); tick((n) => n + 1);
    if (!configured) return setReady(false);
    const { data, error } = await db.from('live_now').select('*');
    setReady(!error);
    if (!error) setReal(Object.fromEntries((data as Live[]).map((x) => [x.target, { ...x, sample: false }])));
  }, []);
  useEffect(() => { reload(); const t = setInterval(reload, 60000); return () => clearInterval(t); }, [reload]);
  const get = (target: string): Live | null => real[target] ?? (!mounted ? null : likelyClosed(target) ? closedNow(target) : DEMO ? sampleLive(target) : null);
  return { get, ready, reload };
}
export const ago = (iso: string | null) => {
  if (!iso) return '';
  const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000));
  return m < 90 ? `${m} min ago` : `${Math.round(m / 60)} h ago`;
};
