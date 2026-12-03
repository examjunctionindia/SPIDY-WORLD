'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { learningApps } from '@/data/apps';
import { dbRequest, readSession } from '@/lib/beatverse-db';

type App = { id: string; name: string; slug: string; logoUrl?: string; bannerUrl?: string; openingLink?: string; active?: number; cardOrder?: number; tag?: string; description?: string; intro?: string; mark?: string; tone?: string };
type MainSettings = {
  telegramUrl: string;
  appVisibility: Record<string, boolean>;
  notifications: { id: string; title: string; body: string; active: boolean }[];
};
type AppSettings = {
  logoUrl: string; bannerUrl: string; tagline: string; intro: string;
  sections: { id: string; title: string; visible: boolean; order:number }[];
  navigation: { id:string; title:string; url:string; visible:boolean; order:number }[];
  footerLinks: { id:string; title:string; url:string; visible:boolean; order:number }[];
  menuOpenMode:'drawer'|'page';
  officialLinks: { id: string; title: string; url: string }[];
};
const MAIN_KEY = 'beat-verse-main-website-settings-v1';
const APP_KEY = 'beat-verse-app-website-settings-v1';
const DEFAULT_MAIN: MainSettings = {
  telegramUrl: '',
  appVisibility: {},
  notifications: []
};
const DEFAULT_APP: AppSettings = {
  logoUrl: '', bannerUrl: '', tagline: '', intro: '',
  sections: [{ id: 'batches', title: 'Batches', visible: true, order:1 }],
  navigation: [{id:'home',title:'Home',url:'/',visible:true,order:1}],
  footerLinks: [{id:'privacy',title:'Privacy Policy',url:'/privacy',visible:true,order:1},{id:'terms',title:'Terms & Conditions',url:'/terms',visible:true,order:2}],
  menuOpenMode:'drawer',
  officialLinks: []
};
const uid = () => crypto.randomUUID();

export default function WebsiteManagementPage() {
  const [apps, setApps] = useState<App[]>([]);
  const [main, setMain] = useState<MainSettings>(DEFAULT_MAIN);
  const [appSettings, setAppSettings] = useState<Record<string, AppSettings>>({});
  const [selected, setSelected] = useState('');
  const [tab, setTab] = useState<'main' | 'app'>('main');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem('beat-verse-owner-demo-v1') || '{"apps":[]}');
      const list = Array.isArray(data.apps) ? data.apps : [];
      setApps(list);
      setSelected(list[0]?.id || '');
      const savedMain = JSON.parse(localStorage.getItem(MAIN_KEY) || 'null');
      if (savedMain) setMain({ ...DEFAULT_MAIN, ...savedMain });
      dbRequest<{telegram_url:string|null;notifications:MainSettings['notifications'];app_visibility:Record<string,boolean>}[]>( 'beat_verse_main_settings?select=telegram_url,notifications,app_visibility&singleton=eq.true')
        .then(rows => {
          if (rows[0]) setMain(current => ({ ...current, telegramUrl: rows[0].telegram_url || '', notifications: rows[0].notifications || [], appVisibility: rows[0].app_visibility || {} }));
        })
        .catch(() => {});
      const savedApps = JSON.parse(localStorage.getItem(APP_KEY) || '{}');
      setAppSettings(savedApps);
    } catch { setNotice('Could not load browser preview settings.'); }
  }, []);

  async function saveMain() {
    const session = readSession();
    if (!session?.access_token) {
      setNotice('Owner login session missing. Please log in again.');
      return;
    }
    try {
      await dbRequest('beat_verse_main_settings?on_conflict=singleton', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ singleton: true, telegram_url: main.telegramUrl.trim() || null, notifications: main.notifications, app_visibility: main.appVisibility })
      }, session.access_token);
      localStorage.setItem(MAIN_KEY, JSON.stringify(main));
      setNotice('Main Website Management saved in Supabase.');
    } catch {
      setNotice('Save failed. Check Owner permissions and Supabase connection.');
    }
  }
  function currentApp(): AppSettings {
    return { ...DEFAULT_APP, ...(appSettings[selected] || {}) };
  }
  function updateApp(patch: Partial<AppSettings>) {
    setAppSettings(current => ({ ...current, [selected]: { ...DEFAULT_APP, ...(current[selected] || {}), ...patch } }));
  }
  function saveApp() {
    localStorage.setItem(APP_KEY, JSON.stringify(appSettings));
    setNotice('App Website settings saved in this browser preview.');
  }
  function updateNotification(id: string, patch: Partial<MainSettings['notifications'][number]>) {
    setMain(current => ({ ...current, notifications: current.notifications.map(n => n.id === id ? { ...n, ...patch } : n) }));
  }
  function addNotification() {
    setMain(current => ({ ...current, notifications: [...current.notifications, { id: uid(), title: '', body: '', active: true }] }));
  }
  function updateSection(id: string, patch: Partial<AppSettings['sections'][number]>) {
    updateApp({ sections: currentApp().sections.map(s => s.id === id ? { ...s, ...patch } : s) });
  }
  function addSection() {
    const title = window.prompt('Section name?');
    if (!title?.trim()) return;
    updateApp({ sections: [...currentApp().sections, { id: uid(), title: title.trim(), visible: true, order:currentApp().sections.length+1 }] });
  }
  function addNavItem(kind:'navigation'|'footerLinks') { updateApp({ [kind]: [...currentApp()[kind], {id:uid(),title:kind==='navigation'?'Menu item':'Footer link',url:'/',visible:true,order:currentApp()[kind].length+1}] }); }
  function updateNavItem(kind:'navigation'|'footerLinks',id:string,patch:Partial<AppSettings['navigation'][number]>) { updateApp({[kind]:currentApp()[kind].map(item=>item.id===id?{...item,...patch}:item)}); }
  function addOfficialLink() {
    updateApp({ officialLinks: [...currentApp().officialLinks, { id: uid(), title: '', url: '' }] });
  }
  const activeApp = currentApp();

  return <main className="site-shell owner-site">
    <header className="topbar app-topbar"><Link className="brand" href="/owner"><span className="brand-symbol">BV</span><span className="brand-name">BEAT <b>VERSE</b><small>WEBSITE MANAGEMENT</small></span></Link><Link className="back-link" href="/owner">← Owner Panel</Link></header>
    <section className="owner-heading"><span className="section-kicker">OWNER MANAGEMENT</span><h1>Website <span>settings.</span></h1><p>Configure the Main Website separately from each App Website.</p></section>
    <div className="owner-alert demo-notice">Telegram Join Link and Main Website notices save to Supabase. App Website preview settings remain browser-local for now.</div>
    {notice && <div className="owner-alert success" role="status">{notice}</div>}
    <div className="owner-toolbar"><div className="motion-options"><button className={tab === 'main' ? 'motion-option selected' : 'motion-option'} onClick={() => { setTab('main'); setNotice(''); }}>Main Website</button><button className={tab === 'app' ? 'motion-option selected' : 'motion-option'} onClick={() => { setTab('app'); setNotice(''); }}>App Website</button></div></div>
    {tab === 'main' ? <section className="owner-panel owner-overview-editor"><div className="owner-panel-title"><h2>Main Website Management</h2><span>App Management · Telegram · Notices</span></div>
      <section className="owner-form">
        <div className="owner-panel-title"><h3>App Directory · Hide / Show</h3><span>Live visibility</span></div>
        <p className="owner-muted">Show se app card main website par dikhega. Hide se sirf main website par card chhupega; app aur uska content delete nahi hoga.</p>
        {learningApps.map(app => <label className="owner-form-row" key={app.slug}><span><strong>{app.name}</strong><small className="owner-muted"> · {app.slug}</small></span><span><input type="checkbox" checked={main.appVisibility[app.slug] !== false} onChange={e => setMain(current => ({...current, appVisibility:{...current.appVisibility,[app.slug]:e.target.checked}}))}/> Show</span></label>)}
      </section>
      <form className="owner-form" onSubmit={e => { e.preventDefault(); saveMain(); }}>
        <div className="owner-panel-title"><h3>Telegram Join Management</h3></div>
        <p className="owner-muted">Telegram Join Link Supabase ke Main Website Settings mein save hoga aur public Home Page par wahin se load hoga.</p>
        <label>Telegram Join Link<input type="url" placeholder="https://t.me/..." value={main.telegramUrl} onChange={e => setMain({ ...main, telegramUrl: e.target.value })} /></label>
        <div className="owner-panel-title"><h3>Main website notifications</h3><button type="button" className="owner-secondary" onClick={addNotification}>+ Add notice</button></div>
        {main.notifications.map(n => <div className="owner-form" key={n.id}><label>Title<input value={n.title} onChange={e => updateNotification(n.id, { title: e.target.value })} /></label><label>Message<textarea value={n.body} onChange={e => updateNotification(n.id, { body: e.target.value })} /></label><label><input type="checkbox" checked={n.active} onChange={e => updateNotification(n.id, { active: e.target.checked })} /> Published</label><button type="button" className="owner-delete" onClick={() => setMain({ ...main, notifications: main.notifications.filter(x => x.id !== n.id) })}>Remove</button></div>)}
        <button className="owner-primary">Save Main Website Management</button>
      </form>
    </section> : <section className="owner-panel owner-overview-editor"><div className="owner-panel-title"><h2>App Website Management</h2></div>
      {!apps.length ? <p className="owner-muted">Create an app in the Owner Panel first.</p> : <>
        <label className="owner-form">Select App<select value={selected} onChange={e => setSelected(e.target.value)}>{apps.map(app => <option key={app.id} value={app.id}>{app.name}</option>)}</select></label>
        <form className="owner-form" onSubmit={e => { e.preventDefault(); saveApp(); }}>
          <label>App name (managed in App Directory)<input value={apps.find(a => a.id === selected)?.name || ''} readOnly /></label>
          <label>Menu behavior<select value={activeApp.menuOpenMode} onChange={e=>updateApp({menuOpenMode:e.target.value as AppSettings['menuOpenMode']})}><option value="drawer">Open side drawer</option><option value="page">Open menu page</option></select></label>
          <label>App logo URL<input type="url" value={activeApp.logoUrl} onChange={e => updateApp({ logoUrl: e.target.value })} /></label>
          <label>App banner URL<input type="url" value={activeApp.bannerUrl} onChange={e => updateApp({ bannerUrl: e.target.value })} /></label>
          <label>Tagline<input value={activeApp.tagline} onChange={e => updateApp({ tagline: e.target.value })} /></label>
          <label>Home introduction<textarea value={activeApp.intro} onChange={e => updateApp({ intro: e.target.value })} /></label>
          <div className="owner-panel-title"><h3>App navigation / menu</h3><button type="button" className="owner-secondary" onClick={()=>addNavItem('navigation')}>+ Add menu item</button></div>
          {activeApp.navigation.map(item=><div className="owner-form-row" key={item.id}><label>Title<input value={item.title} onChange={e=>updateNavItem('navigation',item.id,{title:e.target.value})}/></label><label>Destination (URL or #section)<input value={item.url} onChange={e=>updateNavItem('navigation',item.id,{url:e.target.value})}/></label><label>Order<input type="number" min="1" value={item.order} onChange={e=>updateNavItem('navigation',item.id,{order:Number(e.target.value)})}/></label><label><input type="checkbox" checked={item.visible} onChange={e=>updateNavItem('navigation',item.id,{visible:e.target.checked})}/> Show</label><button type="button" className="owner-delete" onClick={()=>updateApp({navigation:activeApp.navigation.filter(x=>x.id!==item.id)})}>Remove</button></div>)}
          <div className="owner-panel-title"><h3>Home sections</h3><button type="button" className="owner-secondary" onClick={addSection}>+ Add section</button></div>
          {activeApp.sections.map(section => <div className="owner-form-row" key={section.id}><label>Section title<input value={section.title} onChange={e => updateSection(section.id, { title: e.target.value })} /></label><label><input type="checkbox" checked={section.visible} onChange={e => updateSection(section.id, { visible: e.target.checked })} /> Show</label><button type="button" className="owner-delete" onClick={() => updateApp({ sections: activeApp.sections.filter(s => s.id !== section.id) })}>Remove</button></div>)}
          <div className="owner-panel-title"><h3>App footer</h3><button type="button" className="owner-secondary" onClick={()=>addNavItem('footerLinks')}>+ Add footer link</button></div>
          {activeApp.footerLinks.map(item=><div className="owner-form-row" key={item.id}><label>Title<input value={item.title} onChange={e=>updateNavItem('footerLinks',item.id,{title:e.target.value})}/></label><label>Destination<input value={item.url} onChange={e=>updateNavItem('footerLinks',item.id,{url:e.target.value})}/></label><label>Order<input type="number" min="1" value={item.order} onChange={e=>updateNavItem('footerLinks',item.id,{order:Number(e.target.value)})}/></label><label><input type="checkbox" checked={item.visible} onChange={e=>updateNavItem('footerLinks',item.id,{visible:e.target.checked})}/> Show</label><button type="button" className="owner-delete" onClick={()=>updateApp({footerLinks:activeApp.footerLinks.filter(x=>x.id!==item.id)})}>Remove</button></div>)}
          <div className="owner-panel-title"><h3>Official links</h3><button type="button" className="owner-secondary" onClick={addOfficialLink}>+ Add link</button></div>
          {activeApp.officialLinks.map(link => <div className="owner-form" key={link.id}><label>Link title<input value={link.title} onChange={e => updateApp({ officialLinks: activeApp.officialLinks.map(x => x.id === link.id ? { ...x, title: e.target.value } : x) })} /></label><label>URL<input type="url" value={link.url} onChange={e => updateApp({ officialLinks: activeApp.officialLinks.map(x => x.id === link.id ? { ...x, url: e.target.value } : x) })} /></label><button type="button" className="owner-delete" onClick={() => updateApp({ officialLinks: activeApp.officialLinks.filter(x => x.id !== link.id) })}>Remove</button></div>)}
          <p className="owner-muted">App name, slug, icon/mark are managed in App Directory. App-specific theme and Student Profile are not included. Sections and links are app-specific.</p>
          <button className="owner-primary">Save App Website settings</button>
        </form>
      </>}
    </section>}
    <p className="owner-muted">Content Management (Categories, Batches, Teachers, Subjects, Chapters, Classes, Sheets and Notes) remains in the Owner Panel content builder.</p>
  </main>;
}
