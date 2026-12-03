'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { signInOwner } from '@/lib/beatverse-db';

export default function OwnerLoginPage(){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(e:FormEvent){e.preventDefault();setBusy(true);setError('');try{await signInOwner(email.trim(),password);window.location.href='/owner/website/';}catch(err){setError(err instanceof Error?err.message:'Login failed');}finally{setBusy(false);}}
  return <main className="site-shell owner-site"><header className="topbar app-topbar"><Link className="brand" href="/"><span className="brand-symbol">BV</span><span className="brand-name">BEAT <b>VERSE</b><small>OWNER ACCESS</small></span></Link></header><section className="owner-heading"><span className="section-kicker">SECURE ACCESS</span><h1>Owner <span>login.</span></h1><p>Sign in using the Owner account created in Supabase Auth.</p></section><form className="owner-panel owner-form" onSubmit={submit}><label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<div className="owner-alert" role="alert">{error}</div>}<button className="owner-primary" disabled={busy}>{busy?'Signing in…':'Sign in'}</button><p className="owner-muted">Only accounts with Supabase user app_metadata role set to owner can enter.</p></form></main>;
}