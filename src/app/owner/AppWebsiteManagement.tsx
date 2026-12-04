'use client';

import Link from 'next/link';
import { ExternalLink, Eye } from 'lucide-react';

export default function AppWebsiteManagement({appId,appName}:{appId:string;appName:string}) {
  const visitorUrl = `/apps/${appId}`;
  return <section className="owner-panel owner-overview-editor">
    <div className="owner-panel-title"><h2>{appName} · Website Management</h2><span>Visitor Home</span></div>
    <p className="owner-muted">Yahan se app ki public Visitor Home dekhein. Website design aur fixed settings abhi panel se edit nahi hongi.</p>
    <div className="owner-toolbar-actions">
      <Link className="owner-primary" href={visitorUrl}><Eye size={15}/> Visitor Home Preview</Link>
      <Link className="owner-secondary" href={visitorUrl} target="_blank" rel="noreferrer"><ExternalLink size={14}/> Visitor Home Open</Link>
    </div>
    <div className="owner-website-preview">
      <iframe title={appName + ' Visitor Home Preview'} src={visitorUrl} loading="lazy" style={{width:'100%',minHeight:'520px',border:'1px solid var(--line, #ddd)',borderRadius:'14px',background:'#fff'}} />
    </div>
  </section>;
}
