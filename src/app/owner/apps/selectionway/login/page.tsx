'use client';

import {FormEvent,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {ArrowLeft,ShieldCheck,Target} from 'lucide-react';
import {signInAppManager} from '@/lib/beatverse-db';

export default function SelectionWayManagerLogin(){
  const router=useRouter();
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(e:FormEvent){
    e.preventDefault();setBusy(true);setError('');
    try{await signInAppManager(email.trim(),password,'selectionway');router.replace('/owner/apps/selectionway/');}
    catch(err){setError(err instanceof Error?err.message:'Sign in failed.');}
    finally{setBusy(false);}
  }
  return <main className="site-shell owner-site">
    <header className="topbar app-topbar"><Link className="brand" href="/owner/"><span className="brand-symbol"><Target size={20}/></span><span className="brand-name">SELECTION<span style={{color:'var(--accent,#b98a35)'}}>WAY</span><small>APP MANAGEMENT</small></span></Link><Link className="back-link" href="/owner/"><ArrowLeft size={16}/> Main Panel</Link></header>
    <section className="owner-heading"><span className="section-kicker"><ShieldCheck size={14}/> APP-SCOPED ACCESS</span><h1>SelectionWay <span>login.</span></h1><p>Sign in with the account assigned to manage SelectionWay.</p></section>
    <form className="owner-panel owner-form" onSubmit={submit}>
      <label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
      <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
      {error&&<div className="owner-alert error" role="alert">{error}</div>}
      <button className="owner-primary" disabled={busy}>{busy?'Checking access…':'Sign in to SelectionWay'}</button>
      <p className="owner-muted">Only a Supabase account with app_metadata role = app_manager and app_slug = selectionway can enter.</p>
    </form>
  </main>;
}