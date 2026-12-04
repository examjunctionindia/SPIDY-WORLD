'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {ArrowLeft,ExternalLink,Eye,LogOut,ShieldCheck,Target} from 'lucide-react';
import {signOutAppManager,verifyAppManagerSession} from '@/lib/beatverse-db';

export default function SelectionWayManagerDashboard(){
  const router=useRouter();
  const [checking,setChecking]=useState(true);
  useEffect(()=>{let active=true;verifyAppManagerSession('selectionway').then(ok=>{if(!active)return;if(!ok)router.replace('/owner/apps/selectionway/login/');else setChecking(false);});return()=>{active=false;};},[router]);
  async function logout(){await signOutAppManager();router.replace('/owner/apps/selectionway/login/');}
  if(checking)return <main className="site-shell owner-site"><section className="owner-panel"><p className="owner-muted">Verifying SelectionWay access…</p></section></main>;
  return <main className="site-shell owner-site">
    <header className="topbar app-topbar"><Link className="brand" href="/owner/apps/selectionway/"><span className="brand-symbol"><Target size={20}/></span><span className="brand-name">SELECTION<span style={{color:'var(--accent,#b98a35)'}}>WAY</span><small>MANAGEMENT</small></span></Link><button className="owner-secondary" onClick={()=>void logout()}><LogOut size={15}/> Sign out</button></header>
    <section className="owner-heading"><span className="section-kicker"><ShieldCheck size={14}/> SELECTIONWAY ONLY</span><h1>App <span>Management.</span></h1><p>Manage SelectionWay separately from the other apps.</p></section>
    <section className="owner-panel">
      <div className="owner-panel-title"><h2>Website Management</h2><span>Visitor Home</span></div>
      <p className="owner-muted">Visitor Home ko preview ya alag tab mein open karein. Website design aur fixed settings abhi panel se edit nahi hoti.</p>
      <div className="owner-toolbar-actions"><Link className="owner-primary" href="/selectionway/"><Eye size={15}/> Visitor Home Preview</Link><Link className="owner-secondary" href="/selectionway/" target="_blank" rel="noreferrer"><ExternalLink size={14}/> Open Website</Link></div>
      <div className="owner-website-preview"><iframe title="SelectionWay Visitor Home" src="/selectionway/" loading="lazy" style={{width:'100%',minHeight:'520px',border:'1px solid var(--line,#ddd)',borderRadius:'14px',background:'#fff'}}/></div>
    </section>
    <section className="owner-panel">
      <div className="owner-panel-title"><h2>Content Management</h2><span>Next secure module</span></div>
      <p className="owner-muted">Category aur Batch Management ko enable karne se pehle SelectionWay ke liye database-level app scope aur access policies configure karni hain. Isliye abhi editing controls activate nahi kiye gaye.</p>
      <div className="owner-alert demo-notice">SelectionWay content is not yet connected to this manager account. Other apps are not changed.</div>
    </section>
    <div className="owner-toolbar"><Link className="owner-secondary" href="/owner/"><ArrowLeft size={14}/> Main Owner Panel</Link></div>
  </main>;
}