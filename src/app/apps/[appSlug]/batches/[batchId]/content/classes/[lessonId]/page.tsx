import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, FileText, ExternalLink } from 'lucide-react';
import { getLearningApp, learningApps } from '@/data/apps';
import { getLearningBatch, learningBatches } from '@/data/batches';


export const dynamicParams = false;
export function generateStaticParams() {
  const lessonParams = learningBatches.flatMap((batch) =>
    batch.teachers.flatMap((teacher) =>
      teacher.subjects.flatMap((subject) =>
        subject.chapters.flatMap((chapter) =>
          chapter.lessons.map((lesson) => ({
            appSlug: batch.appSlug,
            batchId: batch.id,
            lessonId: lesson.id,
          })),
        ),
      ),
    ),
  );
  const emptyParams = learningApps.map((app) => ({
    appSlug: app.slug,
    batchId: '__empty__',
    lessonId: '__empty__',
  }));
  return [...lessonParams, ...emptyParams];
}

function youtubeEmbed(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) return `https://www.youtube-nocookie.com/embed/${parsed.pathname.slice(1)}`;
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v') || parsed.pathname.split('/').filter(Boolean).pop();
      if (id && (parsed.pathname.includes('/embed/') || parsed.searchParams.has('v') || parsed.pathname.includes('/shorts/'))) return `https://www.youtube-nocookie.com/embed/${id}`;
    }
  } catch { return null; }
  return null;
}

export default async function ClassPlayerPage({ params }: { params: Promise<{ appSlug: string; batchId: string; lessonId: string }> }) {
  const { appSlug, batchId, lessonId } = await params;
  const app = getLearningApp(appSlug);
  const batch = getLearningBatch(appSlug, batchId);
  const lesson = batch?.teachers.flatMap((teacher) => teacher.subjects).flatMap((subject) => subject.chapters).flatMap((chapter) => chapter.lessons).find((item) => item.id === lessonId);
  if (!app || !batch || !lesson) notFound();
  const embedUrl = lesson.videoUrl ? youtubeEmbed(lesson.videoUrl) : null;
  return <main className="site-shell app-site">
    <header className="topbar app-topbar"><Link className="brand" href="/"><span className="brand-symbol"><BookOpen size={20}/></span><span className="brand-name">BEAT <b>VERSE</b><small>YOUR LEARNING UNIVERSE</small></span></Link><Link className="back-link" href={`/apps/${appSlug}/batches/${batchId}/content`}><ArrowLeft size={16}/> Batch content</Link></header>
    <section className="class-player-page"><span className="section-kicker">{batch.name.toUpperCase()}</span><h1>{lesson.title}</h1>
      {embedUrl?<div className="video-frame"><iframe src={embedUrl} title={lesson.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/></div>:lesson.videoUrl?<div className="external-video-card"><p>This class is hosted on an external learning platform.</p><a className="hero-cta" href={lesson.videoUrl} target="_blank" rel="noreferrer">Open video <ExternalLink size={16}/></a></div>:<div className="app-empty-state"><h2>Video not added yet</h2><p>The Owner can add a video link for this class.</p></div>}
      {lesson.notes?.length ? <section className="lesson-notes"><h2>Class notes</h2>{lesson.notes.map(note=><a className="sheet-row" key={note.id} href={note.url} target="_blank" rel="noreferrer"><FileText size={17}/>{note.title}<ExternalLink size={14}/></a>)}</section>:null}
    </section>
  </main>;
}
