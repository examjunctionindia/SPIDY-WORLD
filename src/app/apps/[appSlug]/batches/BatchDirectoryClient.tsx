'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, ChevronRight, Heart, Search } from 'lucide-react';
import { getLearningApp } from '@/data/apps';
import { learningBatches } from '@/data/batches';

const BATCH_FAVORITES_KEY = 'beat-verse-favorite-batches';

export default function BatchDirectoryClient({ appSlug, embedded = false }: { appSlug: string; embedded?: boolean }) {
  const app = getLearningApp(appSlug);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BATCH_FAVORITES_KEY);
      if (saved) setFavorites(JSON.parse(saved) as string[]);
    } catch {
      setFavorites([]);
    }
  }, []);

  const batches = useMemo(() => learningBatches.filter((batch) => batch.appSlug === appSlug && batch.active), [appSlug]);
  const categories = ['All', ...Array.from(new Set(batches.map((batch) => batch.category)))];
  const filtered = batches.filter((batch) => {
    const favoriteKey = `${appSlug}:${batch.id}`;
    const matchesCategory = category === 'All' || batch.category === category;
    const matchesFavorite = !showFavorites || favorites.includes(favoriteKey);
    const searchText = [batch.name, batch.category, batch.id].join(' ').toLowerCase();
    return matchesCategory && matchesFavorite && searchText.includes(query.trim().toLowerCase());
  });

  function toggleFavorite(batchId: string) {
    const key = `${appSlug}:${batchId}`;
    setFavorites((current) => {
      const next = current.includes(key) ? current.filter((item) => item !== key) : [...current, key];
      try {
        window.localStorage.setItem(BATCH_FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // Favorites remain available for this session if storage is unavailable.
      }
      return next;
    });
  }

  if (!app) return <main className="site-shell"><p>App not found.</p><Link href="/">Back to directory</Link></main>;

  const directorySection = (
      <section className={`app-batches batch-directory${embedded ? ' embedded-batch-directory' : ''}`}>
        <div className="section-heading"><div><span className="section-kicker">{embedded ? 'BATCHES & COURSES' : app.name.toUpperCase()}</span><h1>{embedded ? 'Available ' : 'Explore '}<span>batches.</span></h1><p>Search and filter batches by category, then open a batch to view its details.</p></div></div>
        <label className="search-bar"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search batches" aria-label="Search batches" /></label>
        <div className="directory-filters">
          <button className={!showFavorites ? 'filter-chip selected' : 'filter-chip'} onClick={() => setShowFavorites(false)}>All batches</button>
          <button className={showFavorites ? 'filter-chip selected' : 'filter-chip'} onClick={() => setShowFavorites(true)}><Heart size={13} /> Favorites ({batches.filter((batch) => favorites.includes(`${appSlug}:${batch.id}`)).length})</button>
          {categories.slice(1).map((item) => <button key={item} className={category === item ? 'filter-chip selected' : 'filter-chip'} onClick={() => setCategory(category === item ? 'All' : item)}>{item}</button>)}
        </div>
        {filtered.length ? (
          <div className="batch-grid">
            {filtered.map((batch) => (
              <article className="batch-card" key={batch.id}>
                <Link className="batch-card-main" href={`/apps/${app.slug}/batches/${batch.id}`}>
                  <div className="batch-thumbnail">{batch.thumbnail ? <img src={batch.thumbnail} alt="" /> : <BookOpen size={30} />}<span>#{batch.id.slice(0, 8)}</span></div>
                  <div className="batch-card-info">
                    <h2>{batch.name}</h2>
                    <div className="batch-price">{batch.discountedPrice !== undefined ? <><strong>₹{batch.discountedPrice}</strong>{batch.originalPrice !== undefined && batch.originalPrice > batch.discountedPrice && <del>₹{batch.originalPrice}</del>}</> : batch.originalPrice !== undefined ? <strong>₹{batch.originalPrice}</strong> : <strong>Free</strong>}</div>
                    <span className="batch-access">Access Batch <ChevronRight size={16} /></span>
                  </div>
                </Link>
                <button className={favorites.includes(`${appSlug}:${batch.id}`) ? 'batch-favorite saved' : 'batch-favorite'} aria-label={favorites.includes(`${appSlug}:${batch.id}`) ? 'Remove from favorites' : 'Add to favorites'} aria-pressed={favorites.includes(`${appSlug}:${batch.id}`)} onClick={() => toggleFavorite(batch.id)}><Heart size={15} fill={favorites.includes(`${appSlug}:${batch.id}`) ? 'currentColor' : 'none'} /></button>
              </article>
            ))}
          </div>
        ) : (
          <div className="app-empty-state"><div className="empty-book"><BookOpen size={25} /></div><h2>{query ? 'No matching batches' : showFavorites ? 'No favorite batches yet' : 'Batches will appear here'}</h2><p>{query ? 'Try a different search term.' : `No published batches have been added to ${app.name} yet.`}</p>{(query || showFavorites || category !== 'All') && <button className="back-home-cta" onClick={() => { setQuery(''); setCategory('All'); setShowFavorites(false); }}>Clear filters</button>}</div>
        )}
      </section>
  );

  if (embedded) return directorySection;

  return (
    <main className="site-shell app-site">
      <header className="topbar app-topbar">
        <Link className="brand" href="/"><span className="brand-symbol"><BookOpen size={20} /></span><span className="brand-name">BEAT <b>VERSE</b><small>YOUR LEARNING UNIVERSE</small></span></Link>
        <Link className="back-link" href={`/apps/${app.slug}`}><ArrowLeft size={16} /> {app.name}</Link>
      </header>
      {directorySection}
    </main>
  );
}
