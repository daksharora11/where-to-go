'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { db, useUser, useAdult } from '@/lib/supabase';
import { showTour } from '@/lib/tour';

export default function Profile() {
  const user = useUser();
  const [adult, setAdult] = useAdult();
  const [admin, setAdmin] = useState(false);
  useEffect(() => { if (user) db.from('admins').select('user_id').then(({ data }) => setAdmin(!!data?.length)); else setAdmin(false); }, [user]);
  return (<>
    <h1>Profile</h1>
    <button type="button" className="ghost" onClick={showTour}>Show the intro again</button>
    <label className="check"><input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />I am 19 or older</label>
    {user === undefined ? <p>Loading...</p> : user ? <><p>Signed in as {user.email}</p><button className="ghost" onClick={() => db.auth.signOut()}>Sign out</button></>
      : <Link className="btn" href="/signin/">Sign in or join</Link>}
    <div className="box"><b>Add to your home screen</b>
      <span className="sub">iPhone (Safari): tap Share, then Add to Home Screen.</span>
      <span className="sub">Android (Chrome): tap the menu, then Add to Home screen.</span></div>
    {admin && <Link className="ghost" href="/admin/">Admin page</Link>}
  </>);
}
