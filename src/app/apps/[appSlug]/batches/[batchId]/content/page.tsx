import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { getLearningApp, learningApps } from '@/data/apps';
import { getLearningBatch, learningBatches } from '@/data/batches';
import BatchContentClient from './BatchContentClient';

export const dynamicParams = false;
export function generateStaticParams() {
  return [
    ...learningBatches.map((batch) => ({ appSlug: batch.appSlug, batchId: batch.id })),
    ...learningApps.map((app) => ({ appSlug: app.slug, batchId: '__empty__' })),
  ];
}

export default async function BatchContentPage({ params }: { params: Promise<{ appSlug: string; batchId: string }> }) {
  const { appSlug, batchId } = await params;
  const app = getLearningApp(appSlug);
  const batch = getLearningBatch(appSlug, batchId);
  if (!app || !batch) notFound();

  return (
    <main className="site-shell app-site">
      <header className="topbar app-topbar">
        <Link className="brand" href={`/apps/${appSlug}`}>
          <span className="brand-symbol"><BookOpen size={20} /></span>
          <span className="brand-name">{app.name}<small>BEAT VERSE APP</small></span>
        </Link>
        <Link className="back-link" href={`/apps/${appSlug}/batches/${batchId}`}><ArrowLeft size={16} /> Batch</Link>
      </header>
      <section className="app-batches">
        <div className="section-heading"><div><span className="section-kicker">{batch.name}</span><h1>Batch <span>content.</span></h1></div></div>
        <BatchContentClient appSlug={appSlug} batch={batch} />
      </section>
    </main>
  );
}
