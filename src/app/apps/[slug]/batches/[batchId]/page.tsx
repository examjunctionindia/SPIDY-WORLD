import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, FileText, PlayCircle } from 'lucide-react';
import { learningApps, getLearningApp } from '@/data/apps';
import { learningBatches, getLearningBatch } from '@/data/batches';

export const dynamicParams = false;

export function generateStaticParams({ params }: { params: { slug: string } }) {
  const appBatches = learningBatches.filter(batch => batch.appSlug === params.slug && batch.active).map(batch => ({ batchId: batch.id }));
  // A placeholder route keeps static export valid before real batches are added.
  return [...appBatches, { batchId: '__empty__' }];
}

export default async function BatchDetailsPage({ params }: { params: Promise<{ slug: string; batchId: string }> }) {
  const { slug, batchId } = await params;
  const app = getLearningApp(slug);
  const batch = getLearningBatch(slug, batchId);
  if (!app) notFound();
  if (!batch) return <main className="site-shell app-site"><header className="topbar app-topbar"><Link className="back-link" href={`/apps/${slug}`}><ArrowLeft size={16}/> Back to batches</Link></header><section className="app-empty-state"><div className="empty-book"><BookOpen size={24}/></div><h1>Batch content coming soon.</h1><p>Published batch details and learning materials will appear here.</p><Link className="back-home-cta" href={`/apps/${slug}`}>Return to app home</Link></section></main>;

  return <main className="site-shell app-site">
    <header className="topbar app-topbar">
      <Link className="brand" href={`/apps/${app.slug}`}><span className="brand-symbol"><BookOpen size={20}/></span><span className="brand-name">BEAT <b>VERSE</b><small>{app.name.toUpperCase()}</small></span></Link>
      <Link className="back-link" href={`/apps/${app.slug}`}><ArrowLeft size={16}/> Batches</Link>
    </header>
    <section className="batch-detail-hero">
      <div className="batch-detail-art">{batch.thumbnail ? <img src={batch.thumbnail} alt="" /> : <BookOpen size={54}/>}</div>
      <span className="section-kicker">{batch.category || 'Learning batch'}</span>
      <h1>{batch.name}</h1>
      <p>{batch.description}</p>
      <div className="batch-detail-price">{batch.discountedPrice != null ? <><strong>₹{batch.discountedPrice.toLocaleString('en-IN')}</strong>{batch.originalPrice != null && batch.originalPrice > batch.discountedPrice && <del>₹{batch.originalPrice.toLocaleString('en-IN')}</del>}</> : <strong>Batch information</strong>}</div>
    </section>

    <section className="batch-content-preview">
      <div className="section-heading"><div><span className="section-kicker">BATCH CONTENT</span><h2>Teachers & <span>classes.</span></h2></div></div>
      {batch.teachers.length ? <div className="teacher-content-list">{batch.teachers.map(teacher => <article className="teacher-content-card" key={teacher.id}>
        <h2>{teacher.name}</h2>
        {teacher.subjects.map(subject => <section className="subject-content" key={subject.id}>
          <h3>{subject.title}</h3>
          {subject.sheets.length > 0 && <div>{subject.sheets.map(sheet => <a className="sheet-row" key={sheet.id} href={sheet.url} target="_blank" rel="noreferrer"><FileText size={16}/><span>{sheet.title}</span><span className="lesson-open">Open sheet ↗</span></a>)}</div>}
          {subject.chapters.map(chapter => <details className="chapter-item" key={chapter.id}>
            <summary>{chapter.title}<span>{chapter.lessons.length} classes</span></summary>
            {chapter.lessons.map(lesson => <div className="lesson-row" key={lesson.id}><PlayCircle size={16}/><span>{lesson.title}</span>{lesson.videoUrl && <a href={lesson.videoUrl} target="_blank" rel="noreferrer">Watch ↗</a>}</div>)}
            {chapter.lessons.flatMap(lesson => lesson.notes || []).map(note => <a className="sheet-row" key={note.id} href={note.url} target="_blank" rel="noreferrer"><FileText size={16}/><span>{note.title}</span><span className="lesson-open">Open ↗</span></a>)}
          </details>)}
        </section>)}
      </article>)}</div> : <div className="app-empty-state"><div className="empty-book"><BookOpen size={24}/></div><h2>Content will be added soon.</h2><p>Published class and study sheet content will appear here when the Owner adds it.</p></div>}
    </section>
    <div className="app-bottom-note"><BookOpen size={15}/><span>BEAT VERSE · {app.name}</span></div>
  </main>;
}
