import { BookOpen, ChevronRight, GraduationCap } from 'lucide-react';
import { getLearningApp, learningApps } from '@/data/apps';
import { notFound } from 'next/navigation';
import BatchDirectoryClient from './batches/BatchDirectoryClient';

// App landing page includes the searchable, category-filtered batch listing.
export const dynamicParams = false;

export function generateStaticParams() {
  return learningApps.map((app) => ({ appSlug: app.slug }));
}

export default async function LearningAppPage({ params }: { params: Promise<{ appSlug: string }> }) {
  const { appSlug } = await params;
  const app = getLearningApp(appSlug);
  if (!app) notFound();

  return (
    <main className="site-shell app-site">
      <header className="topbar app-topbar">
        <a className="brand" href="/" aria-label="Beat Verse home">
          <span className="brand-symbol"><BookOpen size={20} /></span>
          <span className="brand-name">BEAT <b>VERSE</b><small>YOUR LEARNING UNIVERSE</small></span>
        </a>
      </header>

      <section className="app-hero">
        <div className={`app-hero-mark app-mark ${app.tone}`}>{app.mark}</div>
        <span className="app-tag">{app.tag}</span>
        <h1>{app.name}</h1>
        <p>{app.intro}</p>
        <div className="app-hero-actions"><span className="app-status"><span /> Learning space</span></div>
      </section>

      <section className="app-highlights">
        {app.highlights.map((item, index) => (
          <div className="highlight-card" key={item}><span>0{index + 1}</span><strong>{item}</strong><ChevronRight size={16} /></div>
        ))}
      </section>

      <BatchDirectoryClient appSlug={app.slug} embedded />

      <section className="app-bottom-note"><GraduationCap size={20} /><span>One learning universe. Many ways to grow.</span></section>
    </main>
  );
}
