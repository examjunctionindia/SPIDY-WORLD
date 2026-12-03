import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, BookOpen, ChevronRight, GraduationCap } from 'lucide-react';
import { getLearningApp, learningApps } from '@/data/apps';
import { notFound } from 'next/navigation';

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
        <Link className="brand" href="/" aria-label="Beat Verse home">
          <span className="brand-symbol"><BookOpen size={20} /></span>
          <span className="brand-name">BEAT <b>VERSE</b><small>YOUR LEARNING UNIVERSE</small></span>
        </Link>
        <Link className="back-link" href="/"><ArrowLeft size={16} /> Directory</Link>
      </header>

      <section className="app-hero">
        <div className={`app-hero-mark app-mark ${app.tone}`}>{app.mark}</div>
        <span className="app-tag">{app.tag}</span>
        <h1>{app.name}</h1>
        <p>{app.intro}</p>
        <div className="app-hero-actions">
          <a className="hero-cta" href="#batches">Explore batches <ArrowUpRight size={17} /></a>
          <span className="app-status"><span /> Learning space</span>
        </div>
      </section>

      <section className="app-highlights">
        {app.highlights.map((item, index) => (
          <div className="highlight-card" key={item}><span>0{index + 1}</span><strong>{item}</strong><ChevronRight size={16} /></div>
        ))}
      </section>

      <section className="app-batches" id="batches">
        <div className="section-heading">
          <div><span className="section-kicker">LEARNING DIRECTORY</span><h2>Explore <span>courses.</span></h2></div>
        </div>
        <div className="app-empty-state">
          <div className="empty-book"><BookOpen size={25} /></div>
          <h2>Courses are being organized</h2>
          <p>When course and batch content is added for {app.name}, it will appear here.</p>
          <Link className="back-home-cta" href="/">Back to all apps <ChevronRight size={16} /></Link>
        </div>
      </section>

      <section className="app-bottom-note"><GraduationCap size={20} /><span>One learning universe. Many ways to grow.</span></section>
    </main>
  );
}
