'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type App = { id: string; name: string; slug: string; logoUrl?: string; bannerUrl?: string; openingLink?: string; active?: number; cardOrder?: number; tag?: string; description?: string; intro?: string; mark?: string; tone?: string };
type MainSettings = {
  telegramUrl: string;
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
  const [editingApp, setEditingApp] = useState('new');
  const [appForm, setAppForm] = useState({ name: '', logoUrl: '', bannerUrl: '', openingLink: '', active: true, cardOrder: 1 });

  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem('beat-verse-owner-demo-v1') || '{"apps":[]}');
      const list = Array.isArray(data.apps) ? data.apps : [];
      setApps(list);
      setSelected(list[0]?.id || '');
      const savedMain = JSON.parse(localStorage.getItem(MAIN_KEY) || 'null');
      if (savedMain) setMain({ ...DEFAULT_MAIN, ...savedMain });
      const savedApps = JSON.parse(localStorage.getItem(APP_KEY) || '{}');
      setAppSettings(savedApps);
    } catch { setNotice('Could not load browser preview settings.'); }
  }, []);

  function saveAppDirectory() {
    const name = appForm.name.trim();
    if (!name) { setNotice('App name is required.'); return; }
    const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!slug) { setNotice('Please enter a valid app name.'); return; }
    try {
      const raw = JSON.parse(localStorage.getItem('beat-verse-owner-demo-v1') || '{"apps":[],"batches":[]}');
      const list: App[] = Array.isArray(raw.apps) ? raw.apps : [];
      if (editingApp === 'new') {
        if (list.some(a => a.slug === slug)) { setNotice('An app with this name/slug already exists.'); return; }
        const item: App = { id: crypto.randomUUID(), slug, name, logoUrl: appForm.logoUrl.trim(), bannerUrl: appForm.bannerUrl.trim(), openingLink: appForm.openingLink.trim() || '/' + slug, active: appForm.active ? 1 : 0, cardOrder: Math.max(1, Number(appForm.cardOrder) || list.length + 1), tag: '', description: '', intro: '', mark: name.slice(0,2).toUpperCase(), tone: 'gold' };
        raw.apps = [...list, item];
        setApps(raw.apps);
        setEditingApp(item.id);
        setAppForm({ name: item.name, logoUrl: item.logoUrl || '', bannerUrl: item.bannerUrl || '', openingLink: item.openingLink || '', active: !!item.active, cardOrder: item.cardOrder || 1 });
        setNotice('App added to this browser preview.');
      } else {
        const existing = list.find(a => a.id === editingApp);
        if (!existing) { setNotice('App not found.'); return; }
        const updated = { ...existing, name, logoUrl: appForm.logoUrl.trim(), bannerUrl: appForm.bannerUrl.trim(), openingLink: appForm.openingLink.trim() || '/' + existing.slug, active: appForm.active ? 1 : 0, cardOrder: Math.max(1, Number(appForm.cardOrder) || 1) };
        raw.apps = list.map(a => a.id === editingApp ? updated : a);
        setApps(raw.apps);
        setNotice('App details updated in this browser preview.');
      }
      localStorage.setItem('beat-verse-owner-demo-v1', JSON.stringify(raw));
    } catch { setNotice('Could not save App Management in this browser.'); }
  }
  function chooseAppToEdit(id: string) {
    setEditingApp(id);
    const item = apps.find(a => a.id === id);
    if (item) setAppForm({ name: item.name || '', logoUrl: item.logoUrl || '', bannerUrl: item.bannerUrl || '', openingLink: item.openingLink || '/' + item.slug, active: item.active !== 0, cardOrder: item.cardOrder || 1 });
    else setAppForm({ name: '', logoUrl: '', bannerUrl: '', openingLink: '', active: true, cardOrder: apps.length + 1 });
  }
  function deleteManagedApp() {
    const item = apps.find(a => a.id === editingApp);
    if (!item || !window.confirm('Delete this app from the browser preview?')) return;
    try {
      const raw = JSON.parse(localStorage.getItem('beat-verse-owner-demo-v1') || '{"apps":[],"batches":[]}');
      raw.apps = (Array.isArray(raw.apps) ? raw.apps : []).filter((a: App) => a.id !== editingApp);
      raw.batches = (Array.isArray(raw.batches) ? raw.batches : []).filter((b: { appId: string }) => b.appId !== editingApp);
      localStorage.setItem('beat-verse-owner-demo-v1', JSON.stringify(raw));
      setApps(raw.apps); chooseAppToEdit('new'); setNotice('App deleted from this browser preview.');
    } catch { setNotice('Could not delete app.'); }
  }
  function saveMain() {
    localStorage.setItem(MAIN_KEY, JSON.stringify(main));
    setNotice('Main Website Management saved in this browser preview.');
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
    <div className="owner-alert demo-notice">Preview settings save only in this browser (localStorage). Database/auth is not connected; these settings are not live or production-secure.</div>
    {notice && <div className="owner-alert success" role="status">{notice}</div>}
    <div className="owner-toolbar"><div className="motion-options"><button className={tab === 'main' ? 'motion-option selected' : 'motion-option'} onClick={() => { setTab('main'); setNotice(''); }}>Main Website</button><button className={tab === 'app' ? 'motion-option selected' : 'motion-option'} onClick={() => { setTab('app'); setNotice(''); }}>App Website</button></div></div>
    {tab === 'main' ? <section className="owner-panel owner-overview-editor"><div className="owner-panel-title"><h2>Main Website Management</h2><span>App Management · Telegram · Notices</span></div>
      <section className="owner-form">
        <div className="owner-panel-title"><h3>App Management</h3><button type="button" className="owner-secondary" onClick={() => chooseAppToEdit('new')}>+ Add app</button></div>
        <p className="owner-muted">Add aur Edit ke liye same form. App card par tap configured Opening Link par jayega. Categories yahan nahi hain; woh App Content Management mein rahengi.</p>
        <label>Select app to edit<select value={editingApp} onChange={e => chooseAppToEdit(e.target.value)}><option value="new">＋ New app</option>{apps.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
        <form className="owner-form" onSubmit={e => { e.preventDefault(); saveAppDirectory(); }}>
          <label>App Name<input required maxLength={120} value={appForm.name} onChange={e => setAppForm({...appForm,name:e.target.value})} /></label>
          <label>App Logo URL<input type="url" placeholder="https://..." value={appForm.logoUrl} onChange={e => setAppForm({...appForm,logoUrl:e.target.value})} /></label>
          <label>App Banner URL<input type="url" placeholder="https://..." value={appForm.bannerUrl} onChange={e => setAppForm({...appForm,bannerUrl:e.target.value})} /></label>
          <label>App Opening Link<input required placeholder="/app-home or https://official-site..." value={appForm.openingLink} onChange={e => setAppForm({...appForm,openingLink:e.target.value})} /></label>
          <label><input type="checkbox" checked={appForm.active} onChange={e => setAppForm({...appForm,active:e.target.checked})} /> Show app on Main Website</label>
          <label>App Card Order<input type="number" min="1" value={appForm.cardOrder} onChange={e => setAppForm({...appForm,cardOrder:Number(e.target.value)})} /></label>
          <button className="owner-primary">{editingApp === 'new' ? 'Add App' : 'Save App Changes'}</button>
          {editingApp !== 'new' && <button type="button" className="owner-delete" onClick={deleteManagedApp}>Delete App</button>}
        </form>
        <div className="owner-muted">Current apps: {apps.slice().sort((a,b)=>(a.cardOrder||999)-(b.cardOrder||999)).map(a => `${a.cardOrder||'—'}. ${a.name} · ${a.active===0?'Hidden':'Shown'}`).join(' | ') || 'None'}</div>
      </section>
      <form className="owner-form" onSubmit={e => { e.preventDefault(); saveMain(); }}>
        <div className="owner-panel-title"><h3>Telegram Join Management</h3></div>
        <p className="owner-muted">Telegram Join Card Home Page par hamesha dikhega. Link empty hone par card par tap karne se koi action nahi hoga.</p>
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
