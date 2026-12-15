'use client';
import { useCallback, useEffect, useState } from 'react';
import { db, configured } from './supabase';
import { DEMO, sampleParties } from './demo';

export type Poll = { id: number; question: string; options: string[]; counts: number[]; created_at: string; sample?: boolean };
export type Update = { id: number; place: string; body: string; created_at: string; sample?: boolean };
export type Deal = { id: number; store: string; mall: string; percent: number; what: string; yes: number; gone: number; created_at: string; sample?: boolean };

// How often a store runs sales decides how big a discount has to be before it counts as rare.
// These cut-offs are judgement calls, not store data. Change them as you learn.
export const USUALLY_ON_SALE = ['old navy', 'gap', 'banana republic', 'the childrens place'];
export const RARELY_ON_SALE = ['holt renfrew', 'aritzia', 'lululemon', 'apple', 'canada goose', 'arcteryx', 'louis vuitton', 'gucci', 'moncler', 'tiffany', 'uniqlo', 'sephora'];
const tidy = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
export function cutoff(store: string) {
  const s = tidy(store);
  if (USUALLY_ON_SALE.some((x) => s.startsWith(x))) return 65;
  if (RARELY_ON_SALE.some((x) => s.startsWith(x))) return 20;
  return 40;
}
export const isRare = (d: { store: string; percent: number }) => d.percent >= cutoff(d.store);
export const rarity = (d: { store: string; percent: number }) => d.percent - cutoff(d.store);
export const isGone = (d: Deal) => d.gone >= 3 && d.gone > d.yes;
export const isConfirmed = (d: Deal) => d.yes >= 3 && !isGone(d);

const back = (mins: number) => new Date(Date.now() - mins * 60000).toISOString();
// Invented stores, so no real business is shown running a sale it never announced.
const sampleDeals = (): Deal[] => [
  { id: -1, store: 'Maison Nord (made-up store)', mall: 'yorkdale', percent: 40, what: 'Wool coats, rarely marked down', yes: 6, gone: 0, created_at: back(95), sample: true },
  { id: -2, store: 'Kick Theory (made-up store)', mall: 'vaughan-mills', percent: 55, what: 'Selected sneakers', yes: 4, gone: 1, created_at: back(180), sample: true },
  { id: -4, store: 'Everyday Basics (made-up store)', mall: 'bramalea', percent: 30, what: 'Tees and socks', yes: 2, gone: 0, created_at: back(50), sample: true },
  { id: -3, store: 'North Pine Denim (made-up store)', mall: 'square-one', percent: 50, what: 'All jeans', yes: 1, gone: 0, created_at: back(30), sample: true },
];
const samplePolls = (): Poll[] => [
  { id: -1, question: 'Where are you shopping on Boxing Day?', options: ['Vaughan Mills', 'Premium Outlets', 'Yorkdale', 'Online'], counts: [41, 33, 27, 19], created_at: back(60), sample: true },
  { id: -2, question: 'What makes a party worth it?', options: ['The DJ', 'The crowd', 'The price', 'No line'], counts: [22, 38, 14, 9], created_at: back(200), sample: true },
];
const sampleUpdates = (): Update[] => {
  const ids = sampleParties().map((p) => p.id);
  const say = (n: number, id: string, body: string, mins: number): Update[] => (ids.includes(id) ? [{ id: -n, place: `party:${id}`, body, created_at: back(mins), sample: true }] : []);
  return [...say(1, 's-monday', 'Doors are open, no line yet.', 8), ...say(2, 's-desi', 'Friday tickets moving, get there before 11.', 40), ...say(3, 's-afro', 'Second DJ just got added to the night.', 75)];
};

/** Real posts first, then samples while demo mode is on. ready is false until supabase/phase3.sql has been run. */
export function useFeed<T extends { created_at: string; id: number }>(view: 'live_polls' | 'live_updates' | 'live_deals') {
  const [rows, setRows] = useState<T[]>([]);
  const [ready, setReady] = useState<boolean | null>(null);
  const reload = useCallback(async () => {
    const sample = (DEMO ? { live_polls: samplePolls, live_updates: sampleUpdates, live_deals: sampleDeals }[view]() : []) as unknown as T[];
    if (!configured) { setReady(false); return setRows(sample); }
    const { data, error } = await db.from(view).select('*').order('created_at', { ascending: false }).limit(50);
    setReady(!error);
    setRows([...((data ?? []) as T[]), ...sample]);
  }, [view]);
  useEffect(() => { reload(); const t = setInterval(reload, 60000); return () => clearInterval(t); }, [reload]);
  return { rows, ready, reload };
}

export const postError = (e: { code?: string; message: string }) =>
  e.message.includes('daily limit') ? 'You have hit today’s posting limit.' : e.code === '23514' ? 'Check the length, and leave out links.' : e.code === '23505' ? 'You already did that.' : 'Could not send. Please try again.';
export async function report(kind: 'poll' | 'update' | 'deal', ref: number) {
  const { error } = await db.from('content_reports').insert({ kind, ref });
  return error && error.code !== '23505' ? postError(error) : 'Reported. It is hidden once 3 people report it.';
}
