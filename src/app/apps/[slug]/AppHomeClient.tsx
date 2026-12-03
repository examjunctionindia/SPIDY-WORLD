'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Heart, Search, Star } from 'lucide-react';
import type { LearningApp } from '@/data/apps';
import type { LearningBatch } from '@/data/batches';

const FAVORITES_KEY = 'beat-verse-batch-favorites-v1';

export default function AppHomeClient({ app, batches }: { app: LearningApp; batches: LearningBatch[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      if (Array.isArray(stored)) setFavorites(stored.filter((item): item is string => typeof item === 'string'));
    } catch {}
  }, []);

  function toggleFavorite(id: string) {
    setFavorites(previous => {
      const next = previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id];
      try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }

  function clearFilters() {
    setQuery('');
    setCategory('All');
    setFavoritesOnly(false);
  }

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(batches.map(item => item.category.trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b))],
    [batches]
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return batches.filter(item =>
      item.active &&
      (category === 'All' || item.category === category) &&
      (!favoritesOnly || favorites.includes(item.id)) &&
      (!term || [item.name, item.category, item.description].some(value => value.toLowerCase().includes(term)))
    );
  }, [batches, category, favoritesOnly, favorites, query]);

  return (
    <main className="site-shell app-site">
      <header className="topbar app-topbar">
        <Link className="brand" href="/" aria-label="Beat Verse home">
          <span className="brand-symbol logo-book-3d"><BookOpen size={20} /></span>
          <span className="brand-name">BEAT <b>VERSE</b><small>YOUR LEARNING UNIVERSE</small></span>
        </Link>
        <Link className="back-link" href="/"><ArrowLeft size={16} /> Beat Verse</Link>
      </header>

      <section className="app-hero">
        <div className={`app-mark app-hero-mark ${app.tone}`}>{app.mark}</div>
        <span className="section-kicker">{app.tag}</span>
        <h1>{app.name}<br /><span>learning home.</span></h1>
        <p>{app.intro}</p>
      </section>

      <section className="app-batches batch-directory">
        <div className="section-heading">
          <div>
            <span className="section-kicker">LEARNING SPACE</span>
            <h2>Available <span>batches.</span></h2>
            <p>Search batches or filter by category.</p>
          </div>
          <button className={favoritesOnly ? 'filter-chip selected' : 'filter-chip'} onClick={() => setFavoritesOnly(!favoritesOnly)} aria-pressed={favoritesOnly}>
            <Heart size={13} fill={favoritesOnly ? 'currentColor' : 'none'} /> Favorites
          </button>
        </div>

        <label className="search-bar app-batch-search">
          <Search size={17} />
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search batches..." aria-label="Search batches" />
        </label>

        {categories.length > 1 ? (
          <div className="directory-filters" aria-label="Batch categories">
            {categories.map(item => (
              <button key={item} className={category === item ? 'filter-chip selected' : 'filter-chip'} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>
            ))}
          </div>
        ) : null}

        {filtered.length > 0 ? (
          <div className="batch-grid">
            {filtered.map(batch => (
              <article className="batch-card" key={batch.id}>
                <Link className="batch-card-main" href={`/apps/${app.slug}/batches/${batch.id}`} aria-label={`View ${batch.name} batch`}>
                  <div className="batch-thumbnail">
                    {batch.thumbnail ? <img src={batch.thumbnail} alt="" loading="lazy" /> : <BookOpen size={34} />}
                    <span>{batch.category || 'Batch'}</span>
                  </div>
                  <div className="batch-card-info">
                    <h2>{batch.name}</h2>
                    {batch.discountedPrice != null ? (
                      <div className="batch-price">
                        <strong>₹{batch.discountedPrice.toLocaleString('en-IN')}</strong>
                        {batch.originalPrice != null && batch.originalPrice > batch.discountedPrice ? <del>₹{batch.originalPrice.toLocaleString('en-IN')}</del> : null}
                      </div>
                    ) : <div className="batch-price"><strong>Details available</strong></div>}
                    <div className="batch-access">View batch <span>↗</span></div>
                  </div>
                </Link>
                <button className={favorites.includes(batch.id) ? 'batch-favorite saved' : 'batch-favorite'} onClick={() => toggleFavorite(batch.id)} aria-label={favorites.includes(batch.id) ? 'Remove from favorites' : 'Add to favorites'} aria-pressed={favorites.includes(batch.id)}>
                  <Star size={15} fill={favorites.includes(batch.id) ? 'currentColor' : 'none'} />
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="app-empty-state">
            <div className="empty-book"><BookOpen size={24} /></div>
            <h2>{batches.length === 0 ? 'Batches will appear here.' : favoritesOnly ? 'No favorite batches yet.' : 'No matching batches found.'}</h2>
            <p>{batches.length === 0 ? 'Published batches will appear here when the Owner adds them.' : favoritesOnly ? 'Tap a batch star to save it to favorites.' : 'Try a different search or category.'}</p>
            {query || category !== 'All' || favoritesOnly ? <button className="back-home-cta" onClick={clearFilters}>Clear filters</button> : null}
          </div>
        )}
      </section>

      <div className="app-bottom-note"><BookOpen size={15} /> <span>BEAT VERSE · {app.name}</span></div>
    </main>
  );
}
