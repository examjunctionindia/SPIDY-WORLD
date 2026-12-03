'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Plus, RefreshCw, ShieldCheck, Trash2, Save } from 'lucide-react';
import OwnerContentEditor from './ContentEditor';
import { learningApps } from '@/data/apps';
import type { BatchTeacher } from '@/data/batches';

type AppItem = { id:string; slug:string; name:string; tag:string; description:string; intro:string; mark:string; tone:string; active:number };
type BatchContent = { teachers: BatchTeacher[] };
type BatchItem = { id:string; appId:string; name:string; category:string; description:string; active:boolean; originalPrice:number|null; discountedPrice:number|null; thumbnail:string; content:BatchContent };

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

  async function loadApps(){
    setLoading(true);setErrorText('');
    try{const result=await api<{apps:AppItem[]}>('/api/owner/apps');setApps(result.apps);setSelectedApp(current=>result.apps.some(app=>app.id===current)?current:result.apps[0]?.id||'');}
    catch(e){setErrorText(e instanceof Error?e.message:'Could not load Owner data. Check Cloudflare Access and API setup.');}
    finally{setLoading(false);}
  }
  async function loadBatches(appId:string){
    if(!appId){setBatches([]);return;}
    try{const result=await api<{batches:BatchItem[]}>(`/api/owner/apps/${appId}/batches`);setBatches(result.batches);setSelectedBatch(current=>result.batches.some(batch=>batch.id===current)?current:result.batches[0]?.id||'');}
    catch(e){setErrorText(e instanceof Error?e.message:'Could not load batches.');}
  }
  useEffect(()=>{void loadApps();},[]);
  useEffect(()=>{if(!selectedApp)return;try{const all=JSON.parse(localStorage.getItem('beat-verse-app-categories-v1')||'{}') as Record<string,string[]>;setAppCategories(Array.isArray(all[selectedApp])?all[selectedApp]:[]);}catch{setAppCategories([]);}},[selectedApp]);
  useEffect(()=>{void loadBatches(selectedApp);},[selectedApp]);
  useEffect(()=>{const batch=batches.find(item=>item.id===selectedBatch);if(batch)setOverviewForm({name:batch.name,category:batch.category||'',description:batch.description||'',thumbnail:batch.thumbnail||'',originalPrice:batch.originalPrice==null?'':String(batch.originalPrice),discountedPrice:batch.discountedPrice==null?'':String(batch.discountedPrice)});},[selectedBatch,batches]);

  function saveCategories(next:string[]){setAppCategories(next);try{const all=JSON.parse(localStorage.getItem('beat-verse-app-categories-v1')||'{}') as Record<string,string[]>;all[selectedApp]=next;localStorage.setItem('beat-verse-app-categories-v1',JSON.stringify(all));}catch{setErrorText('Could not save categories in this browser.');}}
  function addCategory(){const value=newCategory.trim();if(!value)return;if(appCategories.some(item=>item.toLowerCase()===value.toLowerCase())){setErrorText('Category already exists for this app.');return;}saveCategories([...appCategories,value]);setNewCategory('');setMessage('App category added (browser preview).');}
  function deleteCategory(value:string){if(!window.confirm('Remove this category? Existing batches using it will be moved to General.'))return;saveCategories(appCategories.filter(item=>item!==value));const data=demoRead();data.batches=data.batches.map(batch=>batch.appId===selectedApp&&batch.category===value?{...batch,category:'General'}:batch);demoWrite(data);setBatches(current=>current.map(batch=>batch.category===value?{...batch,category:'General'}:batch));setOverviewForm(current=>current.category===value?{...current,category:'General'}:current);setBatchForm(current=>current.category===value?{...current,category:'General'}:current);}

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

  return <main className="site-shell owner-site">
    <header className="topbar app-topbar"><Link className="brand" href="/"><span className="brand-symbol"><BookOpen size={20}/></span><span className="brand-name">BEAT <b>VERSE</b><small>OWNER MANAGEMENT</small></span></Link><Link className="back-link" href="/"><ArrowLeft size={16}/> Public site</Link></header>
    <div className="owner-module-links" aria-label="Owner management modules">
      <Link className="owner-module-card" href="#app-content-management"><span className="owner-module-icon"><BookOpen size={19}/></span><span><strong>App Content Management</strong><small>Teachers · Subjects · Chapters · Classes · Videos & resources</small></span><span aria-hidden="true">→</span></Link>
      <Link className="owner-module-card" href="/owner/website"><span className="owner-module-icon"><Save size={19}/></span><span><strong>Main Website & App Website Management</strong><small>Website settings and app home appearance</small></span><span aria-hidden="true">→</span></Link>
    </div>
    <section className="owner-heading"><span className="section-kicker"><ShieldCheck size={14}/> OWNER ONLY</span><h1>Control <span>center.</span></h1><p>Manage learning apps and batches. Database is not connected yet; this preview saves data only in this browser.</p></section><div className="owner-alert demo-notice">Preview mode · Local browser storage · Not secure for real/private content. Do not add credentials or private materials.</div>
    {errorText&&<div className="owner-alert error" role="alert">{errorText}</div>}
    {message&&<div className="owner-alert success" role="status">{message}</div>}
    <div className="owner-toolbar"><strong>{apps.length} learning apps</strong><div className="owner-toolbar-actions"><button className="owner-secondary" onClick={exportPreviewData}>Export local backup</button><button className="owner-secondary" onClick={()=>{void loadApps();if(selectedApp)void loadBatches(selectedApp);}} disabled={loading}><RefreshCw size={15}/> Refresh</button></div></div>
    <div className="owner-layout">
      <section className="owner-panel"><div className="owner-panel-title"><h2>App directory</h2><span>{apps.length}</span></div>
        {loading?<p className="owner-muted">Loading protected data…</p>:apps.length?apps.map(app=><div key={app.id} className={selectedApp===app.id?'owner-app-choice selected':'owner-app-choice'}><button className="owner-app-main" onClick={()=>setSelectedApp(app.id)}><span className="owner-app-mark">{app.mark||app.name.slice(0,2)}</span><span><strong>{app.name}</strong><small>/{app.slug}</small></span><span className={app.active?'owner-status active':'owner-status'}>{app.active?'Active':'Hidden'}</span></button><button className="owner-status-toggle" disabled={busy} onClick={async()=>{setBusy(true);try{await api('/api/owner/apps/'+app.id,{method:'PATCH',body:JSON.stringify({active:app.active?0:1})});setMessage(app.active?'App hidden.':'App published.');await loadApps();}catch(e){setErrorText(e instanceof Error?e.message:'App status update failed.');}finally{setBusy(false);}}}>{app.active?'Hide':'Publish'}</button></div>):<p className="owner-muted">No apps in the database yet.</p>}
        <form className="owner-form" onSubmit={createApp}><h3><Plus size={16}/> Add app</h3><label>App name<input required maxLength={120} value={appForm.name} onChange={e=>setAppForm({...appForm,name:e.target.value,slug:e.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')})}/></label><label>Slug<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} value={appForm.slug} onChange={e=>setAppForm({...appForm,slug:e.target.value})}/></label><label>Category / tag<input maxLength={120} value={appForm.tag} onChange={e=>setAppForm({...appForm,tag:e.target.value})}/></label><label>Description<textarea maxLength={1000} value={appForm.description} onChange={e=>setAppForm({...appForm,description:e.target.value})}/></label><button className="owner-primary" disabled={busy}>Create app</button></form>
      </section>
      <section className="owner-panel"><div className="owner-panel-title"><h2>App Categories</h2><span>{appCategories.length}</span></div><p className="owner-muted">Categories are separate for each selected app. Local preview only.</p><form className="owner-form" onSubmit={e=>{e.preventDefault();addCategory();}}><label>New category<input maxLength={120} value={newCategory} onChange={e=>setNewCategory(e.target.value)} placeholder="e.g. SSC, Railway, Class 10"/></label><button className="owner-primary" disabled={!selectedApp||!newCategory.trim()}><Plus size={14}/> Add category</button></form><div className="owner-category-list">{appCategories.length?appCategories.map(category=><div className="owner-category-chip" key={category}><span>{category}</span><button type="button" className="owner-delete" onClick={()=>deleteCategory(category)} aria-label={'Delete '+category}><Trash2 size={13}/></button></div>):<p className="owner-muted">No categories yet. Add one for this app.</p>}</div></section>
      <section className="owner-panel owner-batch-panel"><div className="owner-panel-title"><h2>Batch management</h2><span>{batches.length}</span></div>
        {!selectedApp?<p className="owner-muted">Select an app first.</p>:<><p className="owner-muted">New batches are created Hidden by default.</p><form className="owner-form" onSubmit={createBatch}><label>Batch name<input required maxLength={180} value={batchForm.name} onChange={e=>setBatchForm({...batchForm,name:e.target.value})}/></label><label>Category<select value={batchForm.category} onChange={e=>setBatchForm({...batchForm,category:e.target.value})}><option value="General">General</option>{appCategories.map(category=><option key={category} value={category}>{category}</option>)}</select></label><label>Thumbnail URL<input type="url" maxLength={2000} value={batchForm.thumbnail} onChange={e=>setBatchForm({...batchForm,thumbnail:e.target.value})}/></label><label>Description<textarea maxLength={5000} value={batchForm.description} onChange={e=>setBatchForm({...batchForm,description:e.target.value})}/></label><div className="owner-form-row"><label>Original price<input type="number" min="0" max="10000000" value={batchForm.originalPrice} onChange={e=>setBatchForm({...batchForm,originalPrice:e.target.value})}/></label><label>Discounted price<input type="number" min="0" max="10000000" value={batchForm.discountedPrice} onChange={e=>setBatchForm({...batchForm,discountedPrice:e.target.value})}/></label></div><button className="owner-primary" disabled={busy}>Create hidden batch</button></form>
        <div className="owner-batch-list"><h3>Existing batches</h3>{batches.length?batches.map(batch=><div className={selectedBatch===batch.id?'owner-batch-item selected':'owner-batch-item'} key={batch.id}><button className="owner-batch-select" onClick={()=>setSelectedBatch(batch.id)}><strong>{batch.name}</strong><small>Full ID: {batch.id}</small><small>{batch.category} · {batch.active?'Active':'Hidden'}</small></button><button className="owner-status-toggle" disabled={busy} onClick={async()=>{setBusy(true);try{await api(`/api/owner/batches/${batch.id}`,{method:'PATCH',body:JSON.stringify({active:!batch.active})});setMessage(batch.active?'Batch hidden.':'Batch published.');await loadBatches(selectedApp);}catch(e){setErrorText(e instanceof Error?e.message:'Status update failed.');}finally{setBusy(false);}}}>{batch.active?'Hide':'Publish'}</button><button className="owner-delete" aria-label={`Delete ${batch.name}`} disabled={busy} onClick={()=>void deleteBatch(batch.id)}><Trash2 size={15}/></button></div>):<p className="owner-muted">No batches created for this app yet.</p>}</div></>}
      </section>
    </div>
    {selectedBatch&&batches.find(batch=>batch.id===selectedBatch)&&<section className="owner-panel owner-overview-editor"><div className="owner-panel-title"><h2>Batch Overview</h2><span>Full ID: {selectedBatch}</span></div><p className="owner-muted">Student side par sirf Batch ID ke first 8 characters show honge. Yahan full unique ID admin ke liye hai.</p><form className="owner-form" onSubmit={saveBatchOverview}><label>Batch name<input required maxLength={180} value={overviewForm.name} onChange={e=>setOverviewForm({...overviewForm,name:e.target.value})}/></label><label>Category<select value={overviewForm.category} onChange={e=>setOverviewForm({...overviewForm,category:e.target.value})}><option value="General">General</option>{appCategories.map(category=><option key={category} value={category}>{category}</option>)}</select></label><label>Thumbnail URL<input type="url" maxLength={2000} value={overviewForm.thumbnail} onChange={e=>setOverviewForm({...overviewForm,thumbnail:e.target.value})}/></label><label>Description<textarea maxLength={5000} value={overviewForm.description} onChange={e=>setOverviewForm({...overviewForm,description:e.target.value})}/></label><div className="owner-form-row"><label>Original price<input type="number" min="0" max="10000000" value={overviewForm.originalPrice} onChange={e=>setOverviewForm({...overviewForm,originalPrice:e.target.value})}/></label><label>Discounted price<input type="number" min="0" max="10000000" value={overviewForm.discountedPrice} onChange={e=>setOverviewForm({...overviewForm,discountedPrice:e.target.value})}/></label></div><button className="owner-primary" disabled={busy}><Save size={15}/> Save overview</button></form></section>}
    <section id="app-content-management" className="owner-panel owner-content-management">
      <div className="owner-panel-title"><h2>App Content Management</h2><span>Content</span></div>
      <p className="owner-muted">Pehle App Directory se app select karein, phir Batch Management se batch select karein. Yahan selected batch ka teacher, subject, chapter, class aur learning content manage hoga.</p>
      {!selectedBatch||!batches.find(batch=>batch.id===selectedBatch)?<div className="owner-alert">App Content Management use karne ke liye ek app aur uska batch select karein.</div>:<OwnerContentEditor key={selectedBatch} batchId={selectedBatch} batchName={batches.find(batch=>batch.id===selectedBatch)!.name} initialContent={batches.find(batch=>batch.id===selectedBatch)!.content||{teachers:[]}} onSaved={()=>void loadBatches(selectedApp)}/>}
    </section>
  </main>;
}
