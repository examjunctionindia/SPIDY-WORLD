'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Plus, Save, Trash2 } from 'lucide-react';

type LinkType = 'youtube' | 'vimeo' | 'google-drive' | 'external' | 'other';
type Resource = { id:string; title:string; url:string; active?:boolean; order?:number };
type Lesson = { id:string; title:string; videoUrl:string; linkType?:LinkType; active?:boolean; order?:number };
type Chapter = { id:string; title:string; lessons:Lesson[] };
type Subject = { id:string; title:string; chapters:Chapter[]; sheets:Resource[]; notes?:Resource[] };
type Teacher = { id:string; name:string; subjects:Subject[] };
type BatchContent = { teachers:Teacher[] };
const API=(process.env.NEXT_PUBLIC_BEAT_VERSE_API_URL||'').replace(/\/$/,'');
const makeId=()=>crypto.randomUUID();
const emptyContent=():BatchContent=>({teachers:[]});
const detectLinkType=(value:string):LinkType=>{
  try{
    const host=new URL(value).hostname.toLowerCase();
    if(host.includes('youtube.com')||host==='youtu.be')return 'youtube';
    if(host.includes('vimeo.com'))return 'vimeo';
    if(host.includes('drive.google.com')||host.includes('docs.google.com'))return 'google-drive';
    if(/^https?:$/.test(new URL(value).protocol))return 'external';
  }catch{}
  return 'other';
};
const linkTypeLabel=(type:LinkType)=>type==='youtube'?'YouTube':type==='vimeo'?'Vimeo':type==='google-drive'?'Google Drive':type==='external'?'External link':'Other';
const freshSubject=():Subject=>({id:makeId(),title:'Subject name',chapters:[],sheets:[],notes:[]});

export default function OwnerContentEditor({batchId,batchName,initialContent,onSaved}:{batchId:string;batchName:string;initialContent:BatchContent;onSaved:()=>void}){
  const [content,setContent]=useState<BatchContent>(initialContent||emptyContent());
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  useEffect(()=>setContent(initialContent||emptyContent()),[batchId,initialContent]);
  const update=(fn:(current:BatchContent)=>BatchContent)=>setContent(current=>fn(current));
  function addTeacher(){update(c=>({...c,teachers:[...c.teachers,{id:makeId(),name:'Teacher name',subjects:[]}]}));}
  function addSubject(tid:string){update(c=>({...c,teachers:c.teachers.map(t=>t.id===tid?{...t,subjects:[...t.subjects,freshSubject()]}:t)}));}
  function addChapter(tid:string,sid:string){update(c=>({...c,teachers:c.teachers.map(t=>t.id!==tid?t:{...t,subjects:t.subjects.map(s=>s.id!==sid?s:{...s,chapters:[...s.chapters,{id:makeId(),title:'Chapter name',lessons:[]}]})})}));}
  function addClass(tid:string,sid:string,cid:string){update(c=>({...c,teachers:c.teachers.map(t=>t.id!==tid?t:{...t,subjects:t.subjects.map(s=>s.id!==sid?s:{...s,chapters:s.chapters.map(ch=>ch.id!==cid?ch:{...ch,lessons:[...ch.lessons,{id:makeId(),title:'Class name',videoUrl:'',linkType:'other',active:true}]})})})}));}
  function addResource(tid:string,sid:string,kind:'sheets'|'notes'){update(c=>({...c,teachers:c.teachers.map(t=>t.id!==tid?t:{...t,subjects:t.subjects.map(s=>s.id!==sid?s:{...s,[kind]:[...(s[kind]||[]),{id:makeId(),title:kind==='sheets'?'Sheet title':'Note title',url:'',active:true,order:(s[kind]||[]).length+1}]})})}));}
  function changeTeacher(tid:string,patch:Partial<Teacher>){update(c=>({...c,teachers:c.teachers.map(t=>t.id===tid?{...t,...patch}:t)}));}
  function changeSubject(tid:string,sid:string,patch:Partial<Subject>){update(c=>({...c,teachers:c.teachers.map(t=>t.id!==tid?t:{...t,subjects:t.subjects.map(s=>s.id===sid?{...s,...patch}:s)})}));}
  function changeChapter(tid:string,sid:string,cid:string,patch:Partial<Chapter>){update(c=>({...c,teachers:c.teachers.map(t=>t.id!==tid?t:{...t,subjects:t.subjects.map(s=>s.id!==sid?s:{...s,chapters:s.chapters.map(ch=>ch.id===cid?{...ch,...patch}:ch)})})}));}
  function changeClass(tid:string,sid:string,cid:string,lid:string,patch:Partial<Lesson>){update(c=>({...c,teachers:c.teachers.map(t=>t.id!==tid?t:{...t,subjects:t.subjects.map(s=>s.id!==sid?s:{...s,chapters:s.chapters.map(ch=>ch.id!==cid?ch:{...ch,lessons:ch.lessons.map(l=>l.id===lid?{...l,...patch}:l)})})})}));}
  function changeResource(tid:string,sid:string,kind:'sheets'|'notes',rid:string,patch:Partial<Resource>){update(c=>({...c,teachers:c.teachers.map(t=>t.id!==tid?t:{...t,subjects:t.subjects.map(s=>s.id!==sid?s:{...s,[kind]:(s[kind]||[]).map(r=>r.id===rid?{...r,...patch}:r)})})}));}
  function removeTeacher(tid:string){update(c=>({...c,teachers:c.teachers.filter(t=>t.id!==tid)}));}
  function removeSubject(tid:string,sid:string){update(c=>({...c,teachers:c.teachers.map(t=>t.id!==tid?t:{...t,subjects:t.subjects.filter(s=>s.id!==sid)})}));}
  function removeChapter(tid:string,sid:string,cid:string){update(c=>({...c,teachers:c.teachers.map(t=>t.id!==tid?t:{...t,subjects:t.subjects.map(s=>s.id!==sid?s:{...s,chapters:s.chapters.filter(ch=>ch.id!==cid)})})}));}
  function removeClass(tid:string,sid:string,cid:string,lid:string){update(c=>({...c,teachers:c.teachers.map(t=>t.id!==tid?t:{...t,subjects:t.subjects.map(s=>s.id!==sid?s:{...s,chapters:s.chapters.map(ch=>ch.id!==cid?ch:{...ch,lessons:ch.lessons.filter(l=>l.id!==lid)})})})}));}
  function removeResource(tid:string,sid:string,kind:'sheets'|'notes',rid:string){update(c=>({...c,teachers:c.teachers.map(t=>t.id!==tid?t:{...t,subjects:t.subjects.map(s=>s.id!==sid?s:{...s,[kind]:(s[kind]||[]).filter(r=>r.id!==rid)})})}));}
  function validate(){
    for(const t of content.teachers){if(!t.name.trim())return 'Every teacher needs a name.';
      for(const s of t.subjects){if(!s.title.trim())return 'Every subject needs a name.';
        for(const ch of s.chapters){if(!ch.title.trim())return 'Every chapter needs a name.';
          for(const l of ch.lessons){if(!l.title.trim())return 'Every class needs a name.';if(l.videoUrl.trim()&&!/^https?:\/\//i.test(l.videoUrl.trim()))return 'Class links must begin with http:// or https://';}
        }
        for(const r of [...(s.sheets||[]),...(s.notes||[])]){if(!r.title.trim())return 'Every Sheet/Note needs a title.';if(r.url.trim()&&!/^https?:\/\//i.test(r.url.trim()))return 'Sheet/Note links must begin with http:// or https://';}
      }
    }
    return '';
  }
  async function save(){setBusy(true);setNotice('');const validation=validate();if(validation){setNotice(validation);setBusy(false);return;}
    try{
      if(!API){const key='beat-verse-owner-demo-v1';const saved=localStorage.getItem(key);const data=saved?JSON.parse(saved):{apps:[],batches:[]};const batch=data.batches.find((item:{id:string})=>item.id===batchId);if(!batch)throw new Error('Batch not found in local preview.');batch.content=content;localStorage.setItem(key,JSON.stringify(data));}
      else{const response=await fetch(API+'/api/owner/batches/'+batchId,{method:'PATCH',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({content})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Save failed');}
      setNotice('Content saved.');onSaved();
    }catch(e){setNotice(e instanceof Error?e.message:'Could not save content.');}finally{setBusy(false);}}
  const countClasses=content.teachers.reduce((n,t)=>n+t.subjects.reduce((m,s)=>m+s.chapters.reduce((k,ch)=>k+ch.lessons.length,0),0),0);
  return <section className="owner-content-editor"><div className="owner-panel-title"><h2><BookOpen size={17}/> Content Management</h2><span>{content.teachers.length} teachers · {countClasses} classes</span></div>
    <p className="owner-muted">Batch: {batchName}. Add and manage Teachers, Subjects, Chapters, Classes, Sheets and Notes. Paste class links; link type is detected automatically and can be changed. File uploads need a configured storage service.</p>
    <button className="owner-secondary" onClick={addTeacher}><Plus size={14}/> Add teacher</button>
    {content.teachers.map(t=><div className="builder-teacher" key={t.id}><div className="builder-row"><input aria-label="Teacher name" value={t.name} onChange={e=>changeTeacher(t.id,{name:e.target.value})}/><button className="owner-delete" onClick={()=>removeTeacher(t.id)}><Trash2 size={14}/> Delete</button></div><button className="owner-secondary" onClick={()=>addSubject(t.id)}><Plus size={13}/> Add subject</button>
      {t.subjects.map(s=><div className="builder-subject" key={s.id}><div className="builder-row"><input aria-label="Subject name" value={s.title} onChange={e=>changeSubject(t.id,s.id,{title:e.target.value})}/><button className="owner-delete" onClick={()=>removeSubject(t.id,s.id)}>Delete</button></div>
        <div className="builder-actions"><button className="owner-secondary" onClick={()=>addChapter(t.id,s.id)}><Plus size={13}/> Chapter</button><button className="owner-secondary" onClick={()=>addResource(t.id,s.id,'sheets')}><Plus size={13}/> Sheet</button><button className="owner-secondary" onClick={()=>addResource(t.id,s.id,'notes')}><Plus size={13}/> Note</button></div>
        {s.chapters.map(ch=><div className="builder-chapter" key={ch.id}><div className="builder-row"><input aria-label="Chapter name" value={ch.title} onChange={e=>changeChapter(t.id,s.id,ch.id,{title:e.target.value})}/><button className="owner-delete" onClick={()=>removeChapter(t.id,s.id,ch.id)}>Delete</button></div><button className="owner-secondary" onClick={()=>addClass(t.id,s.id,ch.id)}><Plus size={13}/> Add class</button>
          {ch.lessons.map(l=><div className="builder-lesson" key={l.id}><div className="builder-row"><input aria-label="Class name" value={l.title} onChange={e=>changeClass(t.id,s.id,ch.id,l.id,{title:e.target.value})}/><button className="owner-delete" onClick={()=>removeClass(t.id,s.id,ch.id,l.id)}>Delete</button></div><label>Class link<input type="url" placeholder="Paste class video/link" value={l.videoUrl} onChange={e=>{const type=detectLinkType(e.target.value);changeClass(t.id,s.id,ch.id,l.id,{videoUrl:e.target.value,linkType:type});}}/></label><div className="builder-row"><label>Detected link type<select value={l.linkType||detectLinkType(l.videoUrl)} onChange={e=>changeClass(t.id,s.id,ch.id,l.id,{linkType:e.target.value as LinkType})}><option value="youtube">YouTube</option><option value="vimeo">Vimeo</option><option value="google-drive">Google Drive</option><option value="external">External link</option><option value="other">Other</option></select></label><label><input type="checkbox" checked={l.active!==false} onChange={e=>changeClass(t.id,s.id,ch.id,l.id,{active:e.target.checked})}/> Show class</label></div></div>)}
        </div>)}
        {(['sheets','notes'] as const).map(kind=><div className="builder-resource-group" key={kind}><h4>{kind==='sheets'?'Sheets':'Notes'}</h4>{(s[kind]||[]).map(r=><div className="builder-lesson" key={r.id}><div className="builder-row"><input aria-label={kind==='sheets'?'Sheet title':'Note title'} value={r.title} onChange={e=>changeResource(t.id,s.id,kind,r.id,{title:e.target.value})}/><button className="owner-delete" onClick={()=>removeResource(t.id,s.id,kind,r.id)}>Delete</button></div><label>PDF / resource URL<input type="url" placeholder="Paste PDF or resource link" value={r.url} onChange={e=>changeResource(t.id,s.id,kind,r.id,{url:e.target.value})}/></label><div className="builder-row"><label>Order<input type="number" min="1" value={r.order??1} onChange={e=>changeResource(t.id,s.id,kind,r.id,{order:Number(e.target.value)})}/></label><label><input type="checkbox" checked={r.active!==false} onChange={e=>changeResource(t.id,s.id,kind,r.id,{active:e.target.checked})}/> Show {kind==='sheets'?'sheet':'note'}</label></div></div>)}</div>)}
      </div>)}
    </div>)}
    <div className="owner-content-footer"><span role="status">{notice}</span><button className="owner-primary" disabled={busy} onClick={()=>void save()}><Save size={14}/> Save content</button></div>
  </section>;
}
