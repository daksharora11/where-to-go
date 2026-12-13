'use client';
import { createClient, type User } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import type { Listing, Score } from './planner';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const configured = Boolean(url && key);
// The publishable key is safe in the browser: the database rules decide who can do what.
export const db = createClient(url || 'http://localhost:54321', key || 'not-set');

export function useUser() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    db.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data } = db.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return user;
}

export function useListings() {
  const [state, setState] = useState<{ list: Listing[]; scores: Record<string, Score>; loading: boolean; error: string }>(
    { list: [], scores: {}, loading: true, error: '' });
  useEffect(() => {
    if (!configured) { setState((s) => ({ ...s, loading: false, error: 'The app is not connected to its database yet. See README step 3.' })); return; }
    Promise.all([db.from('listings').select('*').eq('status', 'live').order('name'), db.from('listing_scores').select('*')]).then(([l, s]) => {
      const today = new Date().toLocaleDateString('en-CA'); // past events drop off
      setState({ list: ((l.data ?? []) as Listing[]).filter((x) => !x.event_date || x.event_date >= today), scores: Object.fromEntries(((s.data ?? []) as Score[]).map((x) => [x.listing_id, x])),
        loading: false, error: l.error || s.error ? 'Could not load listings. Check your connection and try again.' : '' });
    });
  }, []);
  return state;
}

export function useAdult() {
  const [adult, set] = useState(false);
  useEffect(() => { try { set(localStorage.getItem('adult') === 'yes'); } catch {} }, []);
  return [adult, (v: boolean) => { set(v); try { localStorage.setItem('adult', v ? 'yes' : 'no'); } catch {} }] as const;
}
