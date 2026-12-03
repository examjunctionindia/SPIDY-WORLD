'use client';

import Link from 'next/link';
import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronRight, Download, FileText, PlayCircle } from 'lucide-react';
import type { LearningBatch, SheetResource } from '@/data/batches';

type Props = { appSlug: string; batch: LearningBatch };

function ResourceActions({ resource }: { resource: SheetResource }) {
  return (
    <div className="resource-actions">
      <a href={resource.url} target="_blank" rel="noreferrer"><FileText size={14} /> View</a>
      <a href={resource.url} download><Download size={14} /> Download</a>
    </div>
  );
}

export default function BatchContentClient({ appSlug, batch }: Props) {
  const [teacherOpen, setTeacherOpen] = useState<string | null>(null);
  const [subjectOpen, setSubjectOpen] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [resourceTab, setResourceTab] = useState<'Classes' | 'Sheets' | 'Notes'>('Classes');

  return (
    <div className="batch-content-flow">
      <div className="content-flow-label"><BookOpen size={15} /> Teachers</div>
      {batch.teachers.filter(teacher => teacher.active !== false).length ? batch.teachers.filter(teacher => teacher.active !== false).slice().sort((a,b)=>(a.order??0)-(b.order??0)).map((teacher) => {
        const isTeacherOpen = teacherOpen === teacher.id;
        return (
          <section className="flow-card" key={teacher.id}>
            <button className="flow-row teacher-flow-row" type="button" aria-expanded={isTeacherOpen} onClick={() => { setTeacherOpen(isTeacherOpen ? null : teacher.id); setSubjectOpen(null); setSelectedClass(null); }}>
              <span className="flow-avatar">{teacher.name.slice(0, 1).toUpperCase()}</span>
              <span className="flow-row-copy"><strong>{teacher.name}</strong><small>{teacher.subjects.length} subject{teacher.subjects.length === 1 ? '' : 's'}</small></span>
              {isTeacherOpen ? <ChevronDown size={17} /> : <ChevronRight size={17} />}
            </button>
            {isTeacherOpen && (
              <div className="flow-children">
                <div className="content-flow-label">Subjects</div>
                {teacher.subjects.filter(subject => subject.active !== false).slice().sort((a,b)=>(a.order??0)-(b.order??0)).map((subject) => {
                  const subjectKey = `${teacher.id}:${subject.id}`;
                  const isSubjectOpen = subjectOpen === subjectKey;
                  const noteResources = [...(subject.notes || []), ...subject.chapters.filter(chapter => chapter.active !== false).flatMap((chapter) => chapter.lessons.filter(lesson => lesson.active !== false).flatMap((lesson) => lesson.notes || []))].filter(note => note.active !== false).sort((a,b)=>(a.order??0)-(b.order??0));
                  return (
                    <section className="flow-subject" key={subject.id}>
                      <button className="flow-row subject-flow-row" type="button" aria-expanded={isSubjectOpen} onClick={() => { setSubjectOpen(isSubjectOpen ? null : subjectKey); setSelectedClass(null); }}>
                        <span className="flow-row-copy"><strong>{subject.title}</strong></span>
                        {isSubjectOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </button>
                      {isSubjectOpen && (
                        <div className="flow-children subject-children">
                          <div className="content-tabs" role="tablist" aria-label={`${subject.title} resources`}>
                            {(['Classes', 'Sheets', 'Notes'] as const).map((tab) => (
                              <button key={tab} type="button" role="tab" aria-selected={resourceTab === tab} className={resourceTab === tab ? 'content-tab active' : 'content-tab'} onClick={() => { setResourceTab(tab); setSelectedClass(null); }}>{tab}</button>
                            ))}
                          </div>
                          {resourceTab === 'Classes' ? (
                            subject.chapters.filter(chapter => chapter.active !== false).length ? subject.chapters.filter(chapter => chapter.active !== false).slice().sort((a,b)=>(a.order??0)-(b.order??0)).map((chapter) => (
                              <details className="chapter-item" key={chapter.id}>
                                <summary>{chapter.title}<span>{chapter.lessons.length} classes</span></summary>
                                {chapter.lessons.filter(lesson => lesson.active !== false).slice().sort((a,b)=>(a.order??0)-(b.order??0)).map((lesson) => {
                                  const isSelected = selectedClass === lesson.id;
                                  return (
                                    <div className="class-list-item" key={lesson.id}>
                                      <button className="class-select-row" type="button" aria-expanded={isSelected} onClick={() => setSelectedClass(isSelected ? null : lesson.id)}>
                                        <PlayCircle size={16} /><span>{lesson.title}</span>{isSelected ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                                      </button>
                                      {isSelected && (
                                        <div className="class-watch-action">
                                          {lesson.videoUrl ? <Link className="watch-button" href={`/apps/${appSlug}/batches/${batch.id}/content/classes/${lesson.id}`}>Watch <PlayCircle size={15} /></Link> : <span className="resource-unavailable">Video link not added yet.</span>}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </details>
                            )) : <div className="content-empty">Classes will appear here when added.</div>
                          ) : resourceTab === 'Sheets' ? (
                            subject.sheets.filter(sheet => sheet.active !== false).length ? subject.sheets.filter(sheet => sheet.active !== false).slice().sort((a,b)=>(a.order??0)-(b.order??0)).map((sheet) => <div className="resource-row" key={sheet.id}><span>{sheet.title}</span><ResourceActions resource={sheet} /></div>) : <div className="content-empty">Sheets will appear here when added.</div>
                          ) : (
                            noteResources.length ? noteResources.map((note) => <div className="resource-row" key={note.id}><span>{note.title}</span><ResourceActions resource={note} /></div>) : <div className="content-empty">Notes will appear here when added.</div>
                          )}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </section>
        );
      }) : <div className="content-empty">Teacher content will appear here when added.</div>}
    </div>
  );
}
