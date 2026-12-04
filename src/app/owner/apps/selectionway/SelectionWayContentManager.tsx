'use client';

import {FormEvent,useCallback,useEffect,useState} from 'react';
import {Plus,RefreshCw,Trash2,Eye,EyeOff,Pencil,X,Save} from 'lucide-react';
import {dbRequest,readAppManagerSession} from '@/lib/beatverse-db';

type Category={id:string;name:string;is_visible:boolean;display_order:number};
type Batch={id:string;batch_code:string;title:string;category_id:string|null;thumbnail_url:string|null;description:string;price:number;is_visible:boolean;display_order:number;category?:{name:string}|null};
const selectFields='id,batch_code,title,category_id,thumbnail_url,description,price,is_visible,display_order';
export default function SelectionWayContentManager(){
 const [categories,setCategories]=useState<Category[]>([]);
 const [batches,setBatches]=useState<Batch[]>([]);
 const [name,setName]=useState('');
 const [form,setForm]=useState({title:'',category_id:'',thumbnail_url:'',description:'',price:'0'});
 const [editingId,setEditingId]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const token=readAppManagerSession()?.access_token;
 const load=useCallback(async()=>{
  if(!token)throw new Error('App Manager login session missing.');
  const [cats,items]=await Promise.all([
   dbRequest<Category[]>('selectionway_categories?select=id,name,is_visible,display_order&order=display_order.asc,name.asc',{method:'GET'},token),
   dbRequest<Batch[]>('selectionway_batches?select='+selectFields+'&order=created_at.desc',{method:'GET'},token)
  ]);
  setCategories(cats);setBatches(items);
 },[token]);
 useEffect(()=>{load().catch(e=>setError(e instanceof Error?e.message:'Could not load SelectionWay content.'));},[load]);
 async function action(fn:()=>Promise<void>){
  setBusy(true);setError('');setNotice('');
  try{await fn();await load();}
  catch(e){setError(e instanceof Error?e.message:'Request failed.');}
  finally{setBusy(false);}
 }
 async function addCategory(e:FormEvent){e.preventDefault();if(!name.trim())return;await action(async()=>{
  await dbRequest('selectionway_categories',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({name:name.trim(),app_slug:'selectionway'})},token);
  setName('');setNotice('Category added.');
 });}
 async function deleteCategory(id:string){if(!confirm('Delete this category? If batches use it, move those batches first.'))return;await action(async()=>{
  await dbRequest('selectionway_categories?id=eq.'+encodeURIComponent(id),{method:'DELETE',headers:{Prefer:'return=minimal'}},token);setNotice('Category deleted.');
 });}
 async function addBatch(e:FormEvent){e.preventDefault();if(!form.title.trim())return;await action(async()=>{
  const payload={title:form.title.trim(),category_id:form.category_id||null,thumbnail_url:form.thumbnail_url.trim()||null,description:form.description.trim(),price:Number(form.price)||0};
  if(editingId){await dbRequest('selectionway_batches?id=eq.'+encodeURIComponent(editingId),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify(payload)},token);setNotice('Batch changes saved.');}
  else{await dbRequest('selectionway_batches',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({app_slug:'selectionway',...payload,is_visible:false})},token);setNotice('Batch created. It is hidden until you choose Show.');}
  setEditingId(null);setForm({title:'',category_id:'',thumbnail_url:'',description:'',price:'0'});
 });}
 function editBatch(b:Batch){setEditingId(b.id);setForm({title:b.title,category_id:b.category_id||'',thumbnail_url:b.thumbnail_url||'',description:b.description||'',price:String(b.price??0)});}
 async function updateBatch(batch:Batch,patch:Partial<Batch>){await action(async()=>{
  await dbRequest('selectionway_batches?id=eq.'+encodeURIComponent(batch.id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify(patch)},token);setNotice('Batch updated.');
 });}
 async function deleteBatch(batch:Batch){if(!confirm('Delete '+batch.title+'? This cannot be undone.'))return;await action(async()=>{
  await dbRequest('selectionway_batches?id=eq.'+encodeURIComponent(batch.id),{method:'DELETE',headers:{Prefer:'return=minimal'}},token);setNotice('Batch deleted.');
 });}
 return <div className="selectionway-content-manager">
  {error&&<div className="owner-alert error" role="alert">{error}</div>}{notice&&<div className="owner-alert success" role="status">{notice}</div>}
  <section className="owner-panel">
   <div className="owner-panel-title"><h2>Category Management</h2><span>{categories.length} categories</span></div>
   <form className="owner-form" onSubmit={addCategory}><label>Category Name<input maxLength={120} value={name} onChange={e=>setName(e.target.value)} placeholder="SSC, Railway, Banking…" required/></label><button className="owner-primary" disabled={busy||!name.trim()}><Plus size={14}/> Add Category</button></form>
   <div className="owner-category-list">{categories.map(c=><div className="owner-category-chip" key={c.id}><span>{c.name}{!c.is_visible?' · Hidden':''}</span><button className="owner-status-toggle" type="button" disabled={busy} onClick={()=>void action(async()=>{await dbRequest('selectionway_categories?id=eq.'+encodeURIComponent(c.id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({is_visible:!c.is_visible})},token);setNotice(c.is_visible?'Category hidden.':'Category shown.');})}>{c.is_visible?<><EyeOff size={13}/> Hide</>:<><Eye size={13}/> Show</>}</button><button className="owner-delete" type="button" disabled={busy} onClick={()=>void deleteCategory(c.id)}><Trash2 size={13}/> Delete</button></div>)}</div>
  </section>
  <section className="owner-panel owner-batch-panel">
   <div className="owner-panel-title"><h2>Batch Management</h2><span>{batches.length} batches</span></div>
   <form className="owner-form" onSubmit={addBatch}>
    <label>Batch Title / Name<input maxLength={180} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="SSC GD 2027" required/></label>
    <label>Select Category<select value={form.category_id} onChange={e=>setForm({...form,category_id:e.target.value})}><option value="">Select category (optional)</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
    <label>Batch Image URL (Optional)<input type="url" value={form.thumbnail_url} onChange={e=>setForm({...form,thumbnail_url:e.target.value})} placeholder="https://…"/></label>
    <label>Description (Optional)<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
    <label>Batch Price (₹)<input type="number" min="0" step="0.01" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label>
    <button className="owner-primary" disabled={busy||!form.title.trim()}>{editingId?<><Save size={14}/> Save Changes</>:<><Plus size={14}/> Create Batch</>}</button>{editingId&&<button className="owner-secondary" type="button" onClick={()=>{setEditingId(null);setForm({title:'',category_id:'',thumbnail_url:'',description:'',price:'0'});}}><X size={14}/> Cancel Edit</button>}
   </form>
   <div className="owner-batch-list"><h3>Existing Batches</h3>{batches.map(b=><div className="owner-batch-item" key={b.id}>
    <div className="owner-batch-select"><strong>{b.title}</strong><small>{categories.find(c=>c.id===b.category_id)?.name||'General'} · {Number(b.price)===0?'Free':'₹'+Number(b.price).toLocaleString('en-IN')} · {b.is_visible?'Visible':'Hidden'}</small><small>Full Batch ID: <code style={{fontSize:'0.78rem',overflowWrap:'anywhere',userSelect:'all'}}>{b.batch_code}</code></small></div>
    <button className="owner-secondary" type="button" disabled={busy} onClick={()=>editBatch(b)}><Pencil size={14}/> Edit</button>
    <button className="owner-status-toggle" type="button" disabled={busy} onClick={()=>void updateBatch(b,{is_visible:!b.is_visible})}>{b.is_visible?<><EyeOff size={14}/> Hide</>:<><Eye size={14}/> Show</>}</button>
    <button className="owner-delete" type="button" disabled={busy} aria-label={'Delete '+b.title} onClick={()=>void deleteBatch(b)}><Trash2 size={14}/></button>
   </div>)}</div>
   <div className="owner-toolbar-actions"><button className="owner-secondary" type="button" disabled={busy} onClick={()=>void action(async()=>{await load();setNotice('Content refreshed.');})}><RefreshCw size={14}/> Refresh</button></div>
  </section>
 </div>;
}