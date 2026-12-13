'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { db } from '@/lib/supabase';

export default function SignIn() {
  const router = useRouter();
  const [create, setCreate] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg('');
    const { data, error } = create ? await db.auth.signUp({ email, password }) : await db.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return setMsg(error.message);
    if (!data.session) return setMsg('Check your email to confirm your account, then sign in.');
    router.push('/profile/');
  }
  return (<>
    <h1>{create ? 'Join' : 'Sign in'}</h1>
    <form onSubmit={go}>
      <label>Email<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label>Password<input type="password" autoComplete={create ? 'new-password' : 'current-password'} minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {msg && <p role="alert">{msg}</p>}
      <button className="btn" disabled={busy}>{create ? 'Create account' : 'Sign in'}</button>
    </form>
    <button className="ghost" onClick={() => setCreate(!create)}>{create ? 'I already have an account' : 'Create an account'}</button>
    <p className="sub">We store your email and the ratings you post. Other users never see who rated.</p>
  </>);
}
