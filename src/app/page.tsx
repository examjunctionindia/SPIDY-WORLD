import { ArrowUpRight, Bell, BookOpen, ChevronRight, GraduationCap, Search, Sparkles } from 'lucide-react';

const apps = [
  { name: 'SelectionWay', tag: 'Competitive Exams', mark: 'SW', tone: 'violet', description: 'Focused preparation for your next selection.' },
  { name: 'Physics Wallah', tag: 'School & Exams', mark: 'PW', tone: 'blue', description: 'Explore classes, batches and study material.' },
  { name: 'Mission Jeet', tag: 'Exam Preparation', mark: 'MJ', tone: 'green', description: 'Structured learning for ambitious students.' },
  { name: 'Next Topper', tag: 'School Learning', mark: 'NT', tone: 'orange', description: 'Learn concepts and prepare with confidence.' },
  { name: 'Bee Books', tag: 'Books & Notes', mark: 'BB', tone: 'gold', description: 'Find useful books and learning resources.' },
  { name: 'Master Sahab', tag: 'Learning Platform', mark: 'MS', tone: 'pink', description: 'Discover lessons and classroom content.' },
];

export default function HomePage() {
  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Beat Verse home">
          <span className="brand-symbol"><BookOpen size={20} strokeWidth={2.2} /></span>
          <span className="brand-name">BEAT <b>VERSE</b><small>YOUR LEARNING UNIVERSE</small></span>
        </a>
        <nav className="top-actions" aria-label="Main navigation">
          <a className="nav-link active" href="#apps">Explore</a>
          <a className="nav-link" href="#about">About</a>
          <button className="icon-button" aria-label="Notifications"><Bell size={18} /></button>
        </nav>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} /> ONE PLACE. MANY POSSIBILITIES.</div>
          <h1>Your next chapter<br /><span>starts here.</span></h1>
          <p>Discover learning apps, courses and study resources—<br className="desktop-break" />all gathered in one learning universe.</p>
          <a className="hero-cta" href="#apps">Explore learning apps <ArrowUpRight size={17} /></a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="book-glow" />
          <div className="hero-book"><div className="book-spine" /><div className="book-cover"><span>BEAT</span><strong>VERSE</strong><small>LEARN • GROW • ACHIEVE</small><div className="cover-lines" /></div></div>
          <span className="floating-note note-top">LEARN <b>✦</b></span><span className="floating-note note-bottom">GROW EVERY DAY</span>
        </div>
      </section>

      <section className="apps-section" id="apps">
        <div className="section-heading"><div><span className="section-kicker">THE DIRECTORY</span><h2>Find your <span>learning space.</span></h2></div><a className="view-all" href="#apps">View all <ChevronRight size={16} /></a></div>
        <div className="search-bar"><Search size={18} /><span>Search apps, courses and resources</span><kbd>⌕</kbd></div>
        <div className="app-grid">
          {apps.map((app) => <article className="app-card" key={app.name}>
            <div className={`app-mark ${app.tone}`}>{app.mark}</div>
            <div className="app-info"><span className="app-tag">{app.tag}</span><h3>{app.name}</h3><p>{app.description}</p></div>
            <button className="card-arrow" aria-label={`Explore ${app.name}`}><ArrowUpRight size={18} /></button>
          </article>)}
        </div>
      </section>
      <section className="join-banner" id="about"><div className="join-icon"><GraduationCap size={25} /></div><div><h3>Your learning journey, all in one place.</h3><p>Choose an app and start exploring.</p></div><span className="banner-spark">✦</span></section>
      <footer className="minimal-footer"><span>BEAT VERSE <b>© 2026</b></span><span>MADE FOR THE NEXT CHAPTER.</span></footer>
    </main>
  );
}
