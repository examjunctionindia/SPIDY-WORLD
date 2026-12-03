import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, ChevronRight, PlayCircle } from 'lucide-react';
import { getLearningApp, learningApps } from '@/data/apps';
import { getLearningBatch, learningBatches } from '@/data/batches';


export const dynamicParams = false;
export function generateStaticParams() {
  return [...learningBatches.map((batch) => ({ appSlug: batch.appSlug, batchId: batch.id })), ...learningApps.map((app) => ({ appSlug: app.slug, batchId: '__empty__' }))];
}

export default async function BatchOverviewPage({ params }: { params: Promise<{ appSlug: string; batchId: string }> }) {
  const { appSlug, batchId } = await params;
  const app = getLearningApp(appSlug);
  const batch = getLearningBatch(appSlug, batchId);
  if (!app || !batch) notFound();
  return <main className="site-shell app-site"><header className="topbar app-topbar"><Link className="brand" href="/"><span className="brand-symbol"><BookOpen size={20}/></span><span className="brand-name">BEAT <b>VERSE</b><small>YOUR LEARNING UNIVERSE</small></span></Link><Link className="back-link" href={`/apps/${appSlug}/batches`}><ArrowLeft size={16}/> Batches</Link></header>
    <section className="batch-detail-hero"><div className="batch-detail-art">{batch.thumbnail?<img src={batch.thumbnail} alt={batch.name}/>:<BookOpen size={42}/>}</div><span className="section-kicker">BATCH OVERVIEW · #{batch.id.slice(0,8)}</span><h1>{batch.name}</h1><p>{batch.description}</p><div className="batch-detail-price">{batch.discountedPrice!==undefined?<><strong>₹{batch.discountedPrice}</strong>{batch.originalPrice!==undefined&&batch.originalPrice>batch.discountedPrice&&<del>₹{batch.originalPrice}</del>}</>:batch.originalPrice!==undefined?<strong>₹{batch.originalPrice}</strong>:<strong>Free</strong>}</div><Link className="hero-cta" href={`/apps/${appSlug}/batches/${batchId}/content`}>Open batch content <ChevronRight size={17}/></Link></section>
    <section className="batch-content-preview"><div className="section-heading"><div><span className="section-kicker">BATCH CONTENT</span><h2>Start <span>learning.</span></h2></div><Link className="view-all" href={`/apps/${appSlug}/batches/${batchId}/content`}>View content <ChevronRight size={16}/></Link></div><div className="batch-teacher-list">{batch.teachers.map((teacher)=><div className="teacher-row" key={teacher.id}><span className="teacher-avatar">{teacher.name.slice(0,1).toUpperCase()}</span><div><strong>{teacher.name}</strong><small>{teacher.subjects.length} subject{teacher.subjects.length===1?'':'s'}</small></div><PlayCircle size={18}/></div>)}</div></section>
  </main>;
}
