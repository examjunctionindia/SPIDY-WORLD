'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Bell, BookOpen, ChevronRight, GraduationCap, Heart, Search, Sparkles, X } from 'lucide-react';

const apps = [
  { name: 'SelectionWay', tag: 'Competitive Exams', mark: 'SW', tone: 'violet', description: 'Focused preparation for your next selection.' },
  { name: 'Physics Wallah', tag: 'School & Exams', mark: 'PW', tone: 'blue', description: 'Explore classes, batches and study material.' },
  { name: 'Mission Jeet', tag: 'Exam Preparation', mark: 'MJ', tone: 'green', description: 'Structured learning for ambitious students.' },
  { name: 'Next Topper', tag: 'School Learning', mark: 'NT', tone: 'orange', description: 'Learn concepts and prepare with confidence.' },
  { name: 'Bee Books', tag: 'Books & Notes', mark: 'BB', tone: 'gold', description: 'Find useful books and learning resources.' },
  { name: 'Master Sahab', tag: 'Learning Platform', mark: 'MS', tone: 'pink', description: 'Discover lessons and classroom content.' },
];

const FAVORITES_KEY = 'beat-verse-favorite-apps';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(FAVORITES_KEY);
      if (saved) setFavorites(JSON.parse(saved) as string[]);
    } catch {
      setFavorites([]);
    }
  }, []);

  const filteredApps = useMemo(() => {
    const query = search.trim().toLowerCase();
    return apps.filter((app) => {
      const matchesQuery = !query || [app.name, app.tag, app.description].some((value) => value.toLowerCase().includes(query));
      const matchesFavorites = !showFavorites || favorites.includes(app.name);
      return matchesQuery && matchesFavorites;
    });
  }, [search, showFavorites, favorites]);

  function toggleFavorite(name: string) {
    setFavorites((current) => {
      const next = current.includes(name) ? current.filter((item) => item !== name) : [...current, name];
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // Favorites still work for this session if storage is unavailable.
      }
      return next;
    });
  }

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
          <button className="icon-button" aria-label="Notifications" aria-expanded={showNotifications} onClick={() => setShowNotifications((open) => !open)}><Bell size={18} /></button>
        </nav>
        {showNotifications && (
          <div className="notification-popover" role="status">
            <div className="popover-heading"><strong>Notifications</strong><button aria-label="Close notifications" onClick={() => setShowNotifications(false)}><X size={15} /></button></div>
            <p>No new notifications yet.</p>
          </div>
        )}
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
        <div className="section-heading"><div><span className="section-kicker">THE DIRECTORY</span><h2>Find your <span>learning space.</span></h2></div><button className="view-all" onClick={() => { setSearch(''); setShowFavorites(false); }}>View all <ChevronRight size={16} /></button></div>
        <label className="search-bar"><Search size={18} /><input aria-label="Search apps" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search apps, courses and resources" /><kbd>⌕</kbd></label>
        <div className="directory-filters">
          <button className={!showFavorites ? 'filter-chip selected' : 'filter-chip'} onClick={() => setShowFavorites(false)}>All apps</button>
          <button className={showFavorites ? 'filter-chip selected' : 'filter-chip'} onClick={() => setShowFavorites(true)}><Heart size={13} /> Favorites ({favorites.length})</button>
        </div>
        <div className="app-grid">
          {filteredApps.map((app) => (
            <article className="app-card" key={app.name}>
              <div className={`app-mark ${app.tone}`}>{app.mark}</div>
              <div className="app-info"><span className="app-tag">{app.tag}</span><h3>{app.name}</h3><p>{app.description}</p></div>
              <button className={favorites.includes(app.name) ? 'favorite-button saved' : 'favorite-button'} aria-label={favorites.includes(app.name) ? `Remove ${app.name} from favorites` : `Add ${app.name} to favorites`} aria-pressed={favorites.includes(app.name)} onClick={() => toggleFavorite(app.name)}><Heart size={15} fill={favorites.includes(app.name) ? 'currentColor' : 'none'} /></button>
              <span className="card-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
            </article>
          ))}
        </div>
        {filteredApps.length === 0 && <div className="empty-results"><strong>No apps found</strong><p>Try another search or view all apps.</p><button onClick={() => { setSearch(''); setShowFavorites(false); }}>Clear filters</button></div>}
      </section>
      <section className="join-banner" id="about"><div className="join-icon"><GraduationCap size={25} /></div><div><h3>Your learning journey, all in one place.</h3><p>Choose an app and start exploring.</p></div><span className="banner-spark">✦</span></section>
    </main>
  );
}
