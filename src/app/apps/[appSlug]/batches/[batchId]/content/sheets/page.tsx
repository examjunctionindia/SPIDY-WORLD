import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, FileText, ExternalLink } from 'lucide-react';
import { getLearningApp, learningApps } from '@/data/apps';
import { getLearningBatch, learningBatches } from '@/data/batches';


export const dynamicParams = false;
export async function generateStaticParams() {
  return [...learningBatches.map((batch) => ({ appSlug: batch.appSlug, batchId: batch.id })), ...learningApps.map((app) => ({ appSlug: app.slug, batchId: '__empty__' }))];
}

export default async function BatchSheetsPage({ params }: { params: Promise<{ appSlug: string; batchId: string }> }) {
  const { appSlug, batchId } = await params;
  const app = getLearningApp(appSlug);
  const batch = getLearningBatch(appSlug, batchId);
  if (!app || !batch) notFound();
  const teachersWithSheets = batch.teachers.map(teacher => ({...teacher, subjects: teacher.subjects.filter(subject => subject.sheets.length)})).filter(teacher => teacher.subjects.length);
  return <main className="site-shell app-site"><header className="topbar app-topbar"><Link className="brand" href="/"><span className="brand-symbol"><BookOpen size={20}/></span><span className="brand-name">BEAT <b>VERSE</b><small>YOUR LEARNING UNIVERSE</small></span></Link><Link className="back-link" href={`/apps/${appSlug}/batches/${batchId}/content`}><ArrowLeft size={16}/> Classes</Link></header>
    <section className="app-batches"><div className="section-heading"><div><span className="section-kicker">{batch.name}</span><h1>Study <span>sheets.</span></h1></div></div>
      {teachersWithSheets.length ? teachersWithSheets.map(teacher=><section className="teacher-content-card" key={teacher.id}><h2>{teacher.name}</h2>{teacher.subjects.map(subject=><div className="subject-content" key={subject.id}><h3>{subject.title}</h3>{subject.sheets.map(sheet=><a className="sheet-row" key={sheet.id} href={sheet.url} target="_blank" rel="noreferrer"><FileText size={17}/>{sheet.title}<ExternalLink size={14}/></a>)}</div>)}</section>):<div className="app-empty-state"><div className="empty-book"><FileText size={25}/></div><h2>No sheets published yet</h2><p>Study sheets added by the Owner will appear here.</p></div>}
    </section></main>;
}
