'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { LearningApp } from '@/data/apps';
import { readAppScopedJSON } from '@/lib/app-scoped-storage';

type AppMenuItem={id:string;title:string;url:string;visible:boolean;order:number};
type AppSettings={logoUrl?:string;navigation?:AppMenuItem[];menuOpenMode?:'drawer'|'page'};

export default function AppMenuHeader({ app }: { app: LearningApp }) {
  const [open, setOpen] = useState(false);
  const [settings,setSettings]=useState<AppSettings>({});
  useEffect(()=>{setSettings(readAppScopedJSON<AppSettings>(app.slug,'website-settings',{},'beat-verse-app-website-settings-v1'));},[app.slug]);
  const menuItems=(settings.navigation||[{id:'about',title:'About App',url:'#about',visible:true,order:1},{id:'contact',title:'Contact Us',url:'#contact',visible:true,order:2},{id:'help',title:'Help & Support',url:'#help',visible:true,order:3},{id:'privacy',title:'Privacy Policy',url:'/privacy',visible:true,order:4},{id:'terms',title:'Terms & Conditions',url:'/terms',visible:true,order:5}]).filter(item=>item.visible&&item.title.trim()).sort((a,b)=>a.order-b.order);

  return (
    <header className="topbar app-topbar app-home-header">
      <Link className="app-brand" href="/" aria-label="Back to Beat Verse">
        <span className={`app-brand-mark app-mark ${app.tone}`}>{settings.logoUrl ? <img src={settings.logoUrl} alt="" /> : app.logo ? <img src={app.logo} alt="" /> : app.mark}</span>
        <span className="app-brand-name">{app.name}<small>LEARNING APP</small></span>
      </Link>
      <button className="app-menu-trigger" type="button" aria-label={open ? 'Close app menu' : 'Open app menu'} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      {open && (settings.menuOpenMode==='page' ? <nav className="app-menu-page" aria-label={`${app.name} menu`}><div className="app-menu-heading"><strong>{app.name}</strong><button type="button" aria-label="Close menu" onClick={()=>setOpen(false)}><X size={17}/></button></div>{menuItems.map(item=><a className="app-menu-item" key={item.id} href={item.url||'#'} onClick={()=>setOpen(false)}>{item.title}</a>)}</nav> : <><button className="app-menu-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} /><nav className="app-menu-panel" aria-label={`${app.name} menu`}><div className="app-menu-heading"><strong>{app.name}</strong><button type="button" aria-label="Close menu" onClick={() => setOpen(false)}><X size={17} /></button></div>{menuItems.map((item) => <a className="app-menu-item" key={item.id} href={item.url||'#'} target={/^https?:\/\//i.test(item.url)?'_blank':undefined} rel={/^https?:\/\//i.test(item.url)?'noreferrer':undefined} onClick={() => setOpen(false)}>{item.title}</a>)}</nav></>)}
    </header>
  );
}
