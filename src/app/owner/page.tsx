'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Plus, RefreshCw, ShieldCheck, Trash2, Save } from 'lucide-react';
import OwnerContentEditor from './ContentEditor';
import AppWebsiteManagement from './AppWebsiteManagement';
import { dbRequest, readSession } from '@/lib/beatverse-db';
import { learningApps } from '@/data/apps';
import type { BatchTeacher } from '@/data/batches';

type AppItem = { id:string; slug:string; name:string; tag:string; description:string; intro:string; mark:string; tone:string; active:number };
type BatchContent = { teachers: BatchTeacher[] };
type BatchItem = { id:string; appId:string; name:string; category:string; description:string; active:boolean; originalPrice:number|null; discountedPrice:number|null; thumbnail:string; content:BatchContent };
type MainNotice = { id:string; title:string; body:string; active:boolean };
type MainSettings = { telegramUrl:string; notifications:MainNotice[]; appVisibility:Record<string,boolean> };

const apiBase = (process.env.NEXT_PUBLIC_BEAT_VERSE_API_URL || '').replace(/\/$/, '');
const DEMO_KEY='beat-verse-owner-demo-v1';
function defaultOwnerApps():AppItem[] { return learningApps.map(app=>({id:app.slug,slug:app.slug,name:app.name,tag:app.tag,description:app.description,intro:app.intro,mark:app.mark,tone:app.tone,active:1})); }
function demoRead():{apps:AppItem[];batches:BatchItem[]} {
  try {
    const saved=localStorage.getItem(DEMO_KEY);
    if(saved){const data=JSON.parse(saved) as {apps:AppItem[];batches:BatchItem[]};if(!Array.isArray(data.apps))data.apps=[];if(!Array.isArray(data.batches))data.batches=[];if(!data.apps.length){data.apps=defaultOwnerApps();demoWrite(data);}return data;}
  } catch {}
  const data={apps:defaultOwnerApps(),batches:[] as BatchItem[]};
  try{demoWrite(data);}catch{}
  return data;
}
function demoWrite(data:{apps:AppItem[];batches:BatchItem[]}) { localStorage.setItem(DEMO_KEY,JSON.stringify(data)); }
async function api<T>(path:string, init:RequestInit = {}):Promise<T> {
  if(apiBase){
    const response=await fetch(`${apiBase}${path}`,{...init,credentials:'include',headers:{'Content-Type':'application/json',...(init.headers||{})},cache:'no-store'});
    const data=await response.json().catch(()=>({error:'Unexpected API response'}));
    if(!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data as T;
  }
  const data=demoRead(); const method=init.method||'GET'; const body=init.body?JSON.parse(String(init.body)): {};
  if(method==='GET'&&path==='/api/owner/apps') return {apps:data.apps} as T;
  const appBatchMatch=path.match(/^\/api\/owner\/apps\/([^/]+)\/batches$/);
  if(method==='GET'&&appBatchMatch) return {batches:data.batches.filter(batch=>batch.appId===appBatchMatch[1])} as T;
  const appIdMatch=path.match(/^\/api\/owner\/apps\/([^/]+)$/);
  if(appIdMatch&&method==='PATCH'){
    const app=data.apps.find(item=>item.id===appIdMatch[1]);if(!app)throw new Error('App not found.');
    Object.assign(app,body);demoWrite(data);return {ok:true} as T;
  }
  if(appIdMatch&&method==='DELETE'){
    data.apps=data.apps.filter(item=>item.id!==appIdMatch[1]);data.batches=data.batches.filter(item=>item.appId!==appIdMatch[1]);demoWrite(data);return {ok:true} as T;
  }
  if(method==='POST'&&path==='/api/owner/apps'){
    const app:AppItem={id:crypto.randomUUID(),slug:body.slug,name:body.name,tag:body.tag||'',description:body.description||'',intro:'',mark:body.mark||'',tone:body.tone||'gold',active:1};
    if(data.apps.some(item=>item.slug===app.slug)) throw new Error('This app slug already exists.');
    data.apps.unshift(app);demoWrite(data);return app as T;
  }
  if(method==='POST'&&appBatchMatch){
    const batch:BatchItem={id:crypto.randomUUID(),appId:appBatchMatch[1],name:body.name,category:body.category||'General',description:body.description||'',active:false,originalPrice:body.originalPrice??null,discountedPrice:body.discountedPrice??null,thumbnail:body.thumbnail||'',content:body.content||{teachers:[]}};
    data.batches.unshift(batch);demoWrite(data);return {id:batch.id} as T;
  }
  const batchMatch=path.match(/^\/api\/owner\/batches\/([^/]+)$/);
  if(batchMatch){
    const index=data.batches.findIndex(batch=>batch.id===batchMatch[1]);if(index<0)throw new Error('Batch not found.');
    if(method==='DELETE'){data.batches.splice(index,1);demoWrite(data);return {ok:true} as T;}
    if(method==='PATCH'){data.batches[index]={...data.batches[index],...body};demoWrite(data);return {ok:true} as T;}
  }
  throw new Error('Unsupported local preview action.');
}

export default function OwnerPanelPage(){
  const [apps,setApps]=useState<AppItem[]>([]);
  const [batches,setBatches]=useState<BatchItem[]>([]);
  const [selectedApp,setSelectedApp]=useState('');
  const [selectedBatch,setSelectedBatch]=useState('');
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [errorText,setErrorText]=useState('');
  const [appForm,setAppForm]=useState({name:'',slug:'',tag:'',description:''});
  const [batchForm,setBatchForm]=useState({name:'',category:'General',description:'',thumbnail:'',originalPrice:'',discountedPrice:''});
  const [overviewForm,setOverviewForm]=useState({name:'',category:'',description:'',thumbnail:'',originalPrice:'',discountedPrice:''});
  const [appCategories,setAppCategories]=useState<string[]>([]);
  const [newCategory,setNewCategory]=useState('');
  const [view,setView]=useState<'main'|'app'>('main');
  const [appTab,setAppTab]=useState<'website'|'content'>('website');
  const [main,setMain]=useState<MainSettings>({telegramUrl:'',notifications:[],appVisibility:{}});

  async function loadApps(){
    setLoading(true);setErrorText('');
    try{const result=await api<{apps:AppItem[]}>('/api/owner/apps');const source=Array.isArray(result.apps)&&result.apps.length?result.apps:defaultOwnerApps();const list=source.map(app=>({...app,active:main.appVisibility?.[app.slug]===false?0:1}));setApps(list);setSelectedApp(current=>list.some(app=>app.id===current)?current:list[0]?.id||'');}
    catch(e){const fallback=defaultOwnerApps().map(app=>({...app,active:main.appVisibility?.[app.slug]===false?0:1}));setApps(fallback);setSelectedApp(current=>fallback.some(app=>app.id===current)?current:fallback[0]?.id||'');setErrorText('App List is using built-in app entries because the app API could not be reached. Show/Hide is saved through Main Website Settings.');}
    finally{setLoading(false);}
  }
  async function loadBatches(appId:string){
    if(!appId){setBatches([]);return;}
    try{const result=await api<{batches:BatchItem[]}>(`/api/owner/apps/${appId}/batches`);setBatches(result.batches);setSelectedBatch(current=>result.batches.some(batch=>batch.id===current)?current:result.batches[0]?.id||'');}
    catch(e){setErrorText(e instanceof Error?e.message:'Could not load batches.');}
  }
  useEffect(()=>{void loadApps();
    try{const saved=JSON.parse(localStorage.getItem('beat-verse-main-website-settings-v1')||'null');if(saved)setMain({telegramUrl:saved.telegramUrl||'',notifications:Array.isArray(saved.notifications)?saved.notifications:[],appVisibility:saved.appVisibility||{}});}catch{}
    const session=readSession();if(session?.access_token)dbRequest<Array<{telegram_url:string|null;notifications:MainNotice[];app_visibility:Record<string,boolean>}>>('beat_verse_main_settings?select=telegram_url,notifications,app_visibility&singleton=eq.true').then(rows=>{if(rows[0]){const appVisibility=rows[0].app_visibility||{};setMain({telegramUrl:rows[0].telegram_url||'',notifications:rows[0].notifications||[],appVisibility});setApps(current=>current.map(app=>({...app,active:appVisibility[app.slug]===false?0:1})));}}).catch(()=>{});
  },[]);
  useEffect(()=>{if(!selectedApp)return;try{const all=JSON.parse(localStorage.getItem('beat-verse-app-categories-v1')||'{}') as Record<string,string[]>;setAppCategories(Array.isArray(all[selectedApp])?all[selectedApp]:[]);}catch{setAppCategories([]);}},[selectedApp]);
  useEffect(()=>{void loadBatches(selectedApp);},[selectedApp]);
  useEffect(()=>{const batch=batches.find(item=>item.id===selectedBatch);if(batch)setOverviewForm({name:batch.name,category:batch.category||'',description:batch.description||'',thumbnail:batch.thumbnail||'',originalPrice:batch.originalPrice==null?'':String(batch.originalPrice),discountedPrice:batch.discountedPrice==null?'':String(batch.discountedPrice)});},[selectedBatch,batches]);

  function saveCategories(next:string[]){setAppCategories(next);try{const all=JSON.parse(localStorage.getItem('beat-verse-app-categories-v1')||'{}') as Record<string,string[]>;all[selectedApp]=next;localStorage.setItem('beat-verse-app-categories-v1',JSON.stringify(all));}catch{setErrorText('Could not save categories in this browser.');}}
  function addCategory(){const value=newCategory.trim();if(!value)return;if(appCategories.some(item=>item.toLowerCase()===value.toLowerCase())){setErrorText('Category already exists for this app.');return;}saveCategories([...appCategories,value]);setNewCategory('');setMessage('App category added (browser preview).');}
  function deleteCategory(value:string){if(!window.confirm('Remove this category? Existing batches using it will be moved to General.'))return;saveCategories(appCategories.filter(item=>item!==value));const data=demoRead();data.batches=data.batches.map(batch=>batch.appId===selectedApp&&batch.category===value?{...batch,category:'General'}:batch);demoWrite(data);setBatches(current=>current.map(batch=>batch.category===value?{...batch,category:'General'}:batch));setOverviewForm(current=>current.category===value?{...current,category:'General'}:current);setBatchForm(current=>current.category===value?{...current,category:'General'}:current);}

  async function saveMainSettings(){
    setBusy(true);setMessage('');setErrorText('');
    try{localStorage.setItem('beat-verse-main-website-settings-v1',JSON.stringify(main));const session=readSession();
      if(session?.access_token){await dbRequest('beat_verse_main_settings?on_conflict=singleton',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({singleton:true,telegram_url:main.telegramUrl.trim()||null,notifications:main.notifications,app_visibility:main.appVisibility})},session.access_token);setMessage('Main Website Management saved.');}
      else setMessage('Saved in this browser only. Owner database session is not connected.');
    }catch{setErrorText('Save failed. Check Owner permissions and Supabase connection.');}finally{setBusy(false);}
  }
  function addMainNotice(){setMain(current=>({...current,notifications:[...current.notifications,{id:crypto.randomUUID(),title:'',body:'',active:true}]}));}
  function patchMainNotice(id:string,patch:Partial<MainNotice>){setMain(current=>({...current,notifications:current.notifications.map(n=>n.id===id?{...n,...patch}:n)}));}
  async function toggleMainApp(app:AppItem){
    setBusy(true);setErrorText('');setMessage('');
    const nextVisibility={...main.appVisibility,[app.slug]:!Boolean(app.active)};
    const nextMain={...main,appVisibility:nextVisibility};
    try{
      setMain(nextMain);
      setApps(current=>current.map(item=>item.slug===app.slug?{...item,active:app.active?0:1}:item));
      localStorage.setItem('beat-verse-main-website-settings-v1',JSON.stringify(nextMain));
      const session=readSession();
      if(session?.access_token){await dbRequest('beat_verse_main_settings?on_conflict=singleton',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({singleton:true,telegram_url:main.telegramUrl.trim()||null,notifications:main.notifications,app_visibility:nextVisibility})},session.access_token);setMessage(app.active?'App hidden from Main Website.':'App shown on Main Website.');}
      else setMessage('Visibility updated in this browser preview only. Owner database session is not connected.');
    }catch(e){setErrorText(e instanceof Error?e.message:'App visibility update failed.');}
    finally{setBusy(false);}
  }
  function exportPreviewData(){
    const data=demoRead();
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;link.download='beat-verse-preview-backup.json';link.click();
    URL.revokeObjectURL(url);
  }
  async function createApp(event:FormEvent){
    event.preventDefault();setBusy(true);setErrorText('');setMessage('');
    try{await api('/api/owner/apps',{method:'POST',body:JSON.stringify({...appForm,mark:appForm.name.trim().slice(0,2).toUpperCase(),tone:'gold',active:true})});setAppForm({name:'',slug:'',tag:'',description:''});setMessage('App created.');await loadApps();}
    catch(e){setErrorText(e instanceof Error?e.message:'Could not create app.');}
    finally{setBusy(false);}
  }
  async function createBatch(event:FormEvent){
    event.preventDefault();if(!selectedApp)return;setBusy(true);setErrorText('');setMessage('');
    const originalPrice=batchForm.originalPrice===''?null:Number(batchForm.originalPrice);
    const discountedPrice=batchForm.discountedPrice===''?null:Number(batchForm.discountedPrice);
    try{await api(`/api/owner/apps/${selectedApp}/batches`,{method:'POST',body:JSON.stringify({...batchForm,originalPrice,discountedPrice,active:false,content:{teachers:[]}})});setBatchForm({name:'',category:'General',description:'',thumbnail:'',originalPrice:'',discountedPrice:''});setMessage('Batch created as Hidden. Add content and publish when ready.');await loadBatches(selectedApp);}
    catch(e){setErrorText(e instanceof Error?e.message:'Could not create batch.');}
    finally{setBusy(false);}
  }
  async function saveBatchOverview(event:FormEvent){
    event.preventDefault();if(!selectedBatch)return;setBusy(true);setErrorText('');setMessage('');
    const originalPrice=overviewForm.originalPrice===''?null:Number(overviewForm.originalPrice);
    const discountedPrice=overviewForm.discountedPrice===''?null:Number(overviewForm.discountedPrice);
    if(discountedPrice!==null&&originalPrice!==null&&discountedPrice>originalPrice){setErrorText('Discounted price cannot be higher than original price.');setBusy(false);return;}
    try{await api(`/api/owner/batches/${selectedBatch}`,{method:'PATCH',body:JSON.stringify({...overviewForm,originalPrice,discountedPrice})});setMessage('Batch overview saved.');await loadBatches(selectedApp);}
    catch(e){setErrorText(e instanceof Error?e.message:'Could not save batch overview.');}
    finally{setBusy(false);}
  }
  async function deleteBatch(id:string){
    if(!window.confirm('Delete this batch and its content permanently?'))return;
    setBusy(true);setErrorText('');
    try{await api(`/api/owner/batches/${id}`,{method:'DELETE'});setMessage('Batch deleted.');await loadBatches(selectedApp);}
    catch(e){setErrorText(e instanceof Error?e.message:'Could not delete batch.');}
    finally{setBusy(false);}
  }

  const currentApp=apps.find(item=>item.id===selectedApp);
  const currentBatch=batches.find(item=>item.id===selectedBatch);
  return <main className="site-shell owner-site">
    <header className="topbar app-topbar"><Link className="brand" href="/"><span className="brand-symbol"><BookOpen size={20}/></span><span className="brand-name">BEAT <b>VERSE</b><small>OWNER MANAGEMENT</small></span></Link><Link className="back-link" href="/"><ArrowLeft size={16}/> Public site</Link></header>
    <section className="owner-heading"><span className="section-kicker"><ShieldCheck size={14}/> OWNER ONLY</span><h1>{view==='main'?'Main Website Management':currentApp?.name||'App Management'}</h1><p>{view==='main'?'Manage main website Telegram, notifications and app visibility.':'Manage this app website and its public study content.'}</p></section>
    <div className="owner-alert demo-notice">Owner panel · App Website settings and categories use browser preview storage; permanent saving requires the connected database/API.</div>
    {errorText&&<div className="owner-alert error" role="alert">{errorText}</div>}{message&&<div className="owner-alert success" role="status">{message}</div>}
    {view==='main'?<>
      <section className="owner-panel owner-overview-editor">
        <div className="owner-panel-title"><h2>Telegram Link</h2><span>Single link</span></div>
        <label>Telegram URL<input type="url" placeholder="https://t.me/..." value={main.telegramUrl} onChange={e=>setMain(current=>({...current,telegramUrl:e.target.value}))}/></label>
        <div className="owner-panel-title"><h2>Notification Management</h2><button type="button" className="owner-secondary" onClick={addMainNotice}><Plus size={14}/> Add notification</button></div>
        {main.notifications.map(n=><div className="owner-form" key={n.id}>
          <label>Title<input value={n.title} onChange={e=>patchMainNotice(n.id,{title:e.target.value})}/></label>
          <label>Message<textarea value={n.body} onChange={e=>patchMainNotice(n.id,{body:e.target.value})}/></label>
          <label><input type="checkbox" checked={n.active} onChange={e=>patchMainNotice(n.id,{active:e.target.checked})}/> Published</label>
          <button type="button" className="owner-delete" onClick={()=>setMain(current=>({...current,notifications:current.notifications.filter(x=>x.id!==n.id)}))}><Trash2 size={14}/> Delete</button>
        </div>)}
        <button className="owner-primary" disabled={busy} onClick={()=>void saveMainSettings()}><Save size={15}/> Save Main Website Management</button>
      </section>
      <section className="owner-panel">
        <div className="owner-panel-title"><h2>App List</h2><span>{apps.length} apps</span></div>
        <p className="owner-muted">Tap an app to open its App Website Management and App Content Management. Show / Hide controls only the app card on the public Main Website.</p>
        {loading?<p className="owner-muted">Loading apps…</p>:apps.map(app=><div className="owner-app-choice" key={app.id}>
          <button className="owner-app-main" onClick={()=>{setSelectedApp(app.id);setView('app');setAppTab('website');setMessage('');setErrorText('');}}><span className="owner-app-mark">{app.mark||app.name.slice(0,2)}</span><span><strong>{app.name}</strong><small>Tap to manage app</small></span><span aria-hidden="true">›</span></button>
          <button className="owner-status-toggle" disabled={busy} onClick={()=>void toggleMainApp(app)}>{app.active?'Hide':'Show'}</button>
        </div>)}
        {!loading&&!apps.length&&<p className="owner-muted">No apps available.</p>}
        <div className="owner-toolbar-actions"><button className="owner-secondary" disabled={loading} onClick={()=>void loadApps()}><RefreshCw size={14}/> Refresh App List</button></div>
      </section>
    </>:<>
      <div className="owner-toolbar"><button className="owner-secondary" onClick={()=>{setView('main');setMessage('');setErrorText('');}}><ArrowLeft size={14}/> Back to Main Website Management</button></div>
      {!currentApp?<div className="owner-alert">Select an app from the Main Website App List.</div>:<>
        <section className="owner-panel"><div className="owner-panel-title"><h2>{currentApp.name}</h2><span>App Management</span></div>
          <div className="motion-options">
            <button className={appTab==='website'?'motion-option selected':'motion-option'} onClick={()=>{setAppTab('website');setMessage('');}}>App Website Management</button>
            <button className={appTab==='content'?'motion-option selected':'motion-option'} onClick={()=>{setAppTab('content');setMessage('');}}>App Content Management</button>
          </div>
        </section>
        {appTab==='website'?<AppWebsiteManagement appId={currentApp.id} appName={currentApp.name}/>:<>
          <section className="owner-panel">
            <div className="owner-panel-title"><h2>Categories</h2><span>{appCategories.length}</span></div>
            <form className="owner-form" onSubmit={e=>{e.preventDefault();addCategory();}}><label>New category<input value={newCategory} onChange={e=>setNewCategory(e.target.value)} placeholder="SSC, Railway, Police…" maxLength={120}/></label><button className="owner-primary" disabled={!newCategory.trim()}><Plus size={14}/> Add category</button></form>
            <div className="owner-category-list">{appCategories.map(category=><div className="owner-category-chip" key={category}><span>{category}</span><button className="owner-delete" type="button" onClick={()=>{if(window.confirm('Remove this category?'))saveCategories(appCategories.filter(x=>x!==category));}}><Trash2 size={13}/></button></div>)}</div>
          </section>
          <section className="owner-panel owner-batch-panel">
            <div className="owner-panel-title"><h2>Batch Management</h2><span>{batches.length}</span></div><p className="owner-muted">New batches are Hidden by default. Add content before publishing.</p>
            <form className="owner-form" onSubmit={createBatch}>
              <label>Batch name<input required maxLength={180} value={batchForm.name} onChange={e=>setBatchForm({...batchForm,name:e.target.value})}/></label>
              <label>Category<select value={batchForm.category} onChange={e=>setBatchForm({...batchForm,category:e.target.value})}><option value="General">General</option>{appCategories.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
              <label>Thumbnail URL<input type="url" value={batchForm.thumbnail} onChange={e=>setBatchForm({...batchForm,thumbnail:e.target.value})}/></label>
              <label>Description<textarea value={batchForm.description} onChange={e=>setBatchForm({...batchForm,description:e.target.value})}/></label>
              <div className="owner-form-row"><label>Original price<input type="number" min="0" value={batchForm.originalPrice} onChange={e=>setBatchForm({...batchForm,originalPrice:e.target.value})}/></label><label>Discounted price<input type="number" min="0" value={batchForm.discountedPrice} onChange={e=>setBatchForm({...batchForm,discountedPrice:e.target.value})}/></label></div>
              <button className="owner-primary" disabled={busy}>Create hidden batch</button>
            </form>
            <div className="owner-batch-list"><h3>Existing Batches</h3>{batches.map(batch=><div className={selectedBatch===batch.id?'owner-batch-item selected':'owner-batch-item'} key={batch.id}>
              <button className="owner-batch-select" onClick={()=>setSelectedBatch(batch.id)}><strong>{batch.name}</strong><small>{batch.category} · {batch.active?'Published':'Hidden'}</small></button>
              <button className="owner-status-toggle" disabled={busy} onClick={async()=>{setBusy(true);try{await api('/api/owner/batches/'+batch.id,{method:'PATCH',body:JSON.stringify({active:!batch.active})});setMessage(batch.active?'Batch hidden.':'Batch published.');await loadBatches(selectedApp);}catch(e){setErrorText(e instanceof Error?e.message:'Batch visibility update failed.');}finally{setBusy(false);}}}>{batch.active?'Hide':'Publish'}</button>
              <button className="owner-delete" disabled={busy} aria-label={'Delete '+batch.name} onClick={()=>void deleteBatch(batch.id)}><Trash2 size={14}/></button>
            </div>)}</div>
          </section>
          {currentBatch&&<section className="owner-panel owner-overview-editor"><div className="owner-panel-title"><h2>Batch Overview</h2><span>Selected batch</span></div>
            <form className="owner-form" onSubmit={saveBatchOverview}>
              <label>Batch name<input required value={overviewForm.name} onChange={e=>setOverviewForm({...overviewForm,name:e.target.value})}/></label>
              <label>Category<select value={overviewForm.category} onChange={e=>setOverviewForm({...overviewForm,category:e.target.value})}><option value="General">General</option>{appCategories.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
              <label>Thumbnail URL<input type="url" value={overviewForm.thumbnail} onChange={e=>setOverviewForm({...overviewForm,thumbnail:e.target.value})}/></label>
              <label>Description<textarea value={overviewForm.description} onChange={e=>setOverviewForm({...overviewForm,description:e.target.value})}/></label>
              <div className="owner-form-row"><label>Original price<input type="number" min="0" value={overviewForm.originalPrice} onChange={e=>setOverviewForm({...overviewForm,originalPrice:e.target.value})}/></label><label>Discounted price<input type="number" min="0" value={overviewForm.discountedPrice} onChange={e=>setOverviewForm({...overviewForm,discountedPrice:e.target.value})}/></label></div>
              <button className="owner-primary" disabled={busy}><Save size={14}/> Save Batch Overview</button>
            </form>
          </section>}
          <section className="owner-panel owner-content-management"><div className="owner-panel-title"><h2>Study Content</h2><span>{currentBatch?.name||'Select a batch'}</span></div>
            {!currentBatch?<div className="owner-alert">Select a batch above to manage Teachers, Subjects, Chapters, Classes, Sheets, Notes and links.</div>:<OwnerContentEditor key={currentBatch.id} batchId={currentBatch.id} batchName={currentBatch.name} initialContent={currentBatch.content||{teachers:[]}} onSaved={()=>void loadBatches(selectedApp)}/>}
          </section>
        </>}
      </>}
    </>}
  </main>;

}
