import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { getLearningApp, learningApps } from '@/data/apps';
import { getLearningBatch, learningBatches } from '@/data/batches';

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...learningBatches.map((batch) => ({ appSlug: batch.appSlug, batchId: batch.id })),
    ...learningApps.map((app) => ({ appSlug: app.slug, batchId: '__empty__' })),
  ];
}

export default async function BatchDetailsPage({ params }: { params: Promise<{ appSlug: string; batchId: string }> }) {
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
        <Link className="back-link" href={`/apps/${appSlug}`}><ArrowLeft size={16} /> App Home</Link>
      </header>
      <section className="batch-detail-page">
        <span className="section-kicker">BATCH</span>
        <h1>{batch.name}</h1>
        <nav className="batch-page-tabs" aria-label="Batch sections">
          <Link className="batch-page-tab active" href={`/apps/${appSlug}/batches/${batchId}`}>Batch Details</Link>
          <Link className="batch-page-tab" href={`/apps/${appSlug}/batches/${batchId}/content`}>Batch Content</Link>
        </nav>
        <div className="batch-details-empty" aria-label="Batch Details currently empty" />
      </section>
    </main>
  );
}
