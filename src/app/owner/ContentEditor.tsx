'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Plus, Save } from 'lucide-react';

type Resource = { id:string; title:string; url:string };
type Lesson = { id:string; title:string; videoUrl:string; notes:Resource[] };
type Chapter = { id:string; title:string; lessons:Lesson[] };
type Subject = { id:string; title:string; chapters:Chapter[]; sheets:Resource[] };
type Teacher = { id:string; name:string; subjects:Subject[] };
type BatchContent = { teachers:Teacher[] };

const API = (process.env.NEXT_PUBLIC_BEAT_VERSE_API_URL || '').replace(/\/$/, '');
const makeId=()=>crypto.randomUUID();
const emptyContent=():BatchContent=>({teachers:[]});

export default function OwnerContentEditor({batchId,batchName,initialContent,onSaved}:{batchId:string;batchName:string;initialContent:BatchContent;onSaved:()=>void}){
  const [content,setContent]=useState<BatchContent>(initialContent||emptyContent());
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  useEffect(()=>{setContent(initialContent||emptyContent());},[batchId,initialContent]);
  function addTeacher(){setContent(current=>({...current,teachers:[...current.teachers,{id:makeId(),name:'Teacher name',subjects:[]}]}));}
  function addSubject(teacherId:string){setContent(current=>({...current,teachers:current.teachers.map(t=>t.id===teacherId?{...t,subjects:[...t.subjects,{id:makeId(),title:'Subject name',chapters:[],sheets:[]}]}:t)}));}
  function addChapter(teacherId:string,subjectId:string){setContent(current=>({...current,teachers:current.teachers.map(t=>t.id!==teacherId?t:{...t,subjects:t.subjects.map(s=>s.id!==subjectId?s:{...s,chapters:[...s.chapters,{id:makeId(),title:'Chapter name',lessons:[]}]})})}));}
  function addClass(teacherId:string,subjectId:string,chapterId:string){setContent(current=>({...current,teachers:current.teachers.map(t=>t.id!==teacherId?t:{...t,subjects:t.subjects.map(s=>s.id!==subjectId?s:{...s,chapters:s.chapters.map(ch=>ch.id!==chapterId?ch:{...ch,lessons:[...ch.lessons,{id:makeId(),title:'Class name',videoUrl:'',notes:[]}]})})})}));}
  function addSheet(teacherId:string,subjectId:string){setContent(current=>({...current,teachers:current.teachers.map(t=>t.id!==teacherId?t:{...t,subjects:t.subjects.map(s=>s.id!==subjectId?s:{...s,sheets:[...s.sheets,{id:makeId(),title:'Sheet name',url:''}]})})}));}
  async function save(){setBusy(true);setNotice('');try{
    if(!API){const key='beat-verse-owner-demo-v1';const saved=localStorage.getItem(key);const data=saved?JSON.parse(saved):{apps:[],batches:[]};const batch=data.batches.find((item:{id:string})=>item.id===batchId);if(!batch)throw new Error('Batch not found in local preview.');batch.content=content;localStorage.setItem(key,JSON.stringify(data));}
    else{const response=await fetch(API+'/api/owner/batches/'+batchId,{method:'PATCH',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({content})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Save failed');}
    setNotice('Content saved successfully.');onSaved();
  }catch(e){setNotice(e instanceof Error?e.message:'Could not save content.');}finally{setBusy(false);}}
  return <section className="owner-content-editor"><div className="owner-panel-title"><h2><BookOpen size={17}/> Content builder</h2><span>{content.teachers.length} teachers</span></div><p className="owner-muted">Batch: {batchName}. Build the hierarchy below. Changes save only when you press Save.</p><button className="owner-secondary" onClick={addTeacher}><Plus size={14}/> Add teacher</button>
  {content.teachers.map(teacher=><div className="builder-teacher" key={teacher.id}><input aria-label="Teacher name" value={teacher.name} onChange={e=>setContent(c=>({...c,teachers:c.teachers.map(t=>t.id===teacher.id?{...t,name:e.target.value}:t)}))}/><button className="owner-secondary" onClick={()=>addSubject(teacher.id)}><Plus size={13}/> Subject</button>
  {teacher.subjects.map(subject=><div className="builder-subject" key={subject.id}><input aria-label="Subject name" value={subject.title} onChange={e=>setContent(c=>({...c,teachers:c.teachers.map(t=>t.id!==teacher.id?t:{...t,subjects:t.subjects.map(s=>s.id===subject.id?{...s,title:e.target.value}:s)})}))}/><button className="owner-secondary" onClick={()=>addChapter(teacher.id,subject.id)}><Plus size={13}/> Chapter</button><button className="owner-secondary" onClick={()=>addSheet(teacher.id,subject.id)}><Plus size={13}/> Sheet</button>
  {subject.chapters.map(chapter=><div className="builder-chapter" key={chapter.id}><input aria-label="Chapter name" value={chapter.title} onChange={e=>setContent(c=>({...c,teachers:c.teachers.map(t=>t.id!==teacher.id?t:{...t,subjects:t.subjects.map(s=>s.id!==subject.id?s:{...s,chapters:s.chapters.map(ch=>ch.id===chapter.id?{...ch,title:e.target.value}:ch)})})}))}/><button className="owner-secondary" onClick={()=>addClass(teacher.id,subject.id,chapter.id)}><Plus size={13}/> Class</button>
  {chapter.lessons.map(lesson=><div className="builder-lesson" key={lesson.id}><input aria-label="Class name" value={lesson.title} onChange={e=>setContent(c=>({...c,teachers:c.teachers.map(t=>t.id!==teacher.id?t:{...t,subjects:t.subjects.map(s=>s.id!==subject.id?s:{...s,chapters:s.chapters.map(ch=>ch.id!==chapter.id?ch:{...ch,lessons:ch.lessons.map(l=>l.id===lesson.id?{...l,title:e.target.value}:l)})})})}))}/><input aria-label="Video URL" type="url" placeholder="Video link" value={lesson.videoUrl} onChange={e=>setContent(c=>({...c,teachers:c.teachers.map(t=>t.id!==teacher.id?t:{...t,subjects:t.subjects.map(s=>s.id!==subject.id?s:{...s,chapters:s.chapters.map(ch=>ch.id!==chapter.id?ch:{...ch,lessons:ch.lessons.map(l=>l.id===lesson.id?{...l,videoUrl:e.target.value}:l)})})})}))}/></div>)}</div>)}
  {subject.sheets.map(sheet=><div className="builder-lesson" key={sheet.id}><input aria-label="Sheet title" value={sheet.title} onChange={e=>setContent(c=>({...c,teachers:c.teachers.map(t=>t.id!==teacher.id?t:{...t,subjects:t.subjects.map(s=>s.id!==subject.id?s:{...s,sheets:s.sheets.map(sh=>sh.id===sheet.id?{...sh,title:e.target.value}:sh)})})}))}/><input aria-label="Sheet URL" type="url" placeholder="PDF / sheet link" value={sheet.url} onChange={e=>setContent(c=>({...c,teachers:c.teachers.map(t=>t.id!==teacher.id?t:{...t,subjects:t.subjects.map(s=>s.id!==subject.id?s:{...s,sheets:s.sheets.map(sh=>sh.id===sheet.id?{...sh,url:e.target.value}:sh)})})}))}/></div>)}</div>)}</div>)}
  <div className="owner-content-footer"><span>{notice}</span><button className="owner-primary" disabled={busy} onClick={()=>void save()}><Save size={14}/> Save content</button></div></section>;
}
