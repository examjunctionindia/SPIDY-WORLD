import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, FileText, PlayCircle } from 'lucide-react';
import { getLearningApp, learningApps } from '@/data/apps';
import { getLearningBatch, learningBatches } from '@/data/batches';


export const dynamicParams = false;
export function generateStaticParams() { return [...learningBatches.map((batch) => ({ appSlug: batch.appSlug, batchId: batch.id })), ...learningApps.map((app) => ({ appSlug: app.slug, batchId: '__empty__' }))]; }

export default async function BatchContentPage({ params }: { params: Promise<{ appSlug: string; batchId: string }> }) {
  const { appSlug, batchId } = await params;
  const app = getLearningApp(appSlug);
  const batch = getLearningBatch(appSlug, batchId);
  if (!app || !batch) notFound();
  const hasContent = batch.teachers.some((teacher) => teacher.subjects.length > 0);

  return (
    <main className="site-shell app-site">
      <header className="topbar app-topbar">
        <Link className="brand" href="/">
          <span className="brand-symbol"><BookOpen size={20} /></span>
          <span className="brand-name">BEAT <b>VERSE</b><small>YOUR LEARNING UNIVERSE</small></span>
        </Link>
        <Link className="back-link" href={`/apps/${appSlug}/batches/${batchId}`}><ArrowLeft size={16} /> Overview</Link>
      </header>
      <section className="app-batches">
        <div className="section-heading"><div><span className="section-kicker">{batch.name}</span><h1>Batch <span>content.</span></h1></div></div>
        {hasContent ? (
          <div className="teacher-content-list">
            {batch.teachers.map((teacher) => (
              <section className="teacher-content-card" key={teacher.id}>
                <h2>{teacher.name}</h2>
                {teacher.subjects.map((subject) => (
                  <div className="subject-content" key={subject.id}>
                    <h3>{subject.title}</h3>
                    <div className="content-tabs"><Link className="content-tab active" href={`/apps/${appSlug}/batches/${batchId}/content`}>Classes</Link><Link className="content-tab" href={`/apps/${appSlug}/batches/${batchId}/content/sheets`}>Sheets</Link></div>
                    {subject.chapters.map((chapter) => (
                      <details className="chapter-item" key={chapter.id}>
                        <summary>{chapter.title}<span>{chapter.lessons.length} classes</span></summary>
                        {chapter.lessons.map((lesson) => (
                          <div className="lesson-row" key={lesson.id}>
                            <PlayCircle size={17} /><span>{lesson.title}</span>
                            {lesson.videoUrl && <a href={lesson.videoUrl} target="_blank" rel="noreferrer">Watch</a>}
                            {lesson.notes?.map((note) => <a key={note.id} href={note.url} target="_blank" rel="noreferrer">{note.title}</a>)}
                          </div>
                        ))}
                      </details>
                    ))}
                    {subject.sheets.map((sheet) => <a className="sheet-row" key={sheet.id} href={sheet.url} target="_blank" rel="noreferrer"><FileText size={17} />{sheet.title}</a>)}
                  </div>
                ))}
              </section>
            ))}
          </div>
        ) : (
          <div className="app-empty-state"><div className="empty-book"><BookOpen size={25} /></div><h2>Content is being organized</h2><p>Classes and sheets added by the Owner will appear here.</p></div>
        )}
      </section>
    </main>
  );
}
