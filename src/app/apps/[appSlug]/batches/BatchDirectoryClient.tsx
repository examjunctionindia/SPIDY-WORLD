'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, ChevronRight, Heart, Search } from 'lucide-react';
import { getLearningApp } from '@/data/apps';
import { learningBatches, type LearningBatch, type BatchTeacher } from '@/data/batches';
import BatchContentClient from './[batchId]/content/BatchContentClient';
import { readAppScopedJSON } from '@/lib/app-scoped-storage';
import { dbRequest } from '@/lib/beatverse-db';

const BATCH_FAVORITES_KEY = 'beat-verse-favorite-batches';
const FAVORITES_FILTER = 'Favorites';

export default function BatchDirectoryClient({ appSlug, embedded = false }: { appSlug: string; embedded?: boolean }) {
  const app = getLearningApp(appSlug);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [managedCategories, setManagedCategories] = useState<string[]>([]);
  const [managedBatches, setManagedBatches] = useState<LearningBatch[]>([]);
  const [selectedManagedBatch, setSelectedManagedBatch] = useState<LearningBatch | null>(null);
  const [managedTab, setManagedTab] = useState<'details'|'content'>('details');
  const [appWebsiteSettings, setAppWebsiteSettings] = useState<{logoUrl?:string;bannerUrl?:string;tagline?:string;intro?:string;sections?:{id:string;title:string;visible:boolean}[];officialLinks?:{id:string;title:string;url:string}[]}>({});

  useEffect(() => {
    try {
      setAppWebsiteSettings(readAppScopedJSON<typeof appWebsiteSettings>(appSlug,'website-settings',{},'beat-verse-app-website-settings-v1'));
    } catch { setAppWebsiteSettings({}); }
  }, [appSlug]);

  useEffect(() => {
    let active=true;
    if(appSlug==='selectionway'){
      Promise.all([
        dbRequest<{id:string;name:string;is_visible:boolean}[]>('selectionway_categories?select=id,name,is_visible&is_visible=eq.true&order=display_order.asc,name.asc'),
        dbRequest<{id:string;batch_code:string;title:string;category_id:string|null;thumbnail_url:string|null;description:string;price:number;is_visible:boolean;display_order:number;category:{name:string}|null}[]>('selectionway_batches?select=id,batch_code,title,category_id,thumbnail_url,description,price,is_visible,display_order,category:selectionway_categories(name)&is_visible=eq.true&order=display_order.asc,created_at.desc')
      ]).then(([cats,items])=>{
        if(!active)return;
        setManagedCategories(cats.map(c=>c.name));
        setManagedBatches(items.map(item=>({id:item.id,appSlug,name:item.title,thumbnail:item.thumbnail_url||undefined,description:item.description||'',category:item.category?.name||'General',originalPrice:Number(item.price)||0,active:true,teachers:[],batchCode:item.batch_code} as LearningBatch)));
      }).catch(()=>{if(active){setManagedCategories([]);setManagedBatches([]);}});
      return ()=>{active=false;};
    }
    try {
      const ownerData = JSON.parse(window.localStorage.getItem('beat-verse-owner-demo-v1') || '{"batches":[]}') as { batches?: { id:string; appId:string; name:string; category:string; description:string; active:boolean; originalPrice:number|null; discountedPrice:number|null; thumbnail:string; content:{teachers:BatchTeacher[]} }[] };
      const items = (ownerData.batches || []).filter(item => item.appId === appSlug && item.active).map(item => ({ id:item.id, appSlug, name:item.name, thumbnail:item.thumbnail || undefined, description:item.description || '', category:item.category || 'General', originalPrice:item.originalPrice ?? undefined, discountedPrice:item.discountedPrice ?? undefined, active:true, teachers:item.content?.teachers || [] } as LearningBatch));
      setManagedBatches(items);
    } catch { setManagedBatches([]); }
    return ()=>{active=false;};
  }, [appSlug]);
  useEffect(() => {
    if(appSlug==='selectionway')return;
    try {
      const savedCategories = readAppScopedJSON<string[]>(appSlug,'categories',[],'beat-verse-app-categories-v1');
      setManagedCategories(Array.isArray(savedCategories) ? savedCategories : []);
    } catch { setManagedCategories([]); }
  }, [appSlug]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BATCH_FAVORITES_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setFavorites(parsed.filter((item): item is string => typeof item === 'string'));
      }
    } catch {
      setFavorites([]);
    }
  }, []);

  const batches = useMemo(
    () => [...learningBatches.filter((batch) => batch.appSlug === appSlug && batch.active), ...managedBatches],
    [appSlug, managedBatches],
  );

  const categories = useMemo(() => {
    const appCategories = Array.from(new Set(
      batches
        .map((batch) => batch.category.trim())
        .filter((item) => item && item.toLowerCase() !== FAVORITES_FILTER.toLowerCase()),
    )).concat(managedCategories.filter(item => item.trim() && item.toLowerCase() !== FAVORITES_FILTER.toLowerCase())).filter((item,index,array)=>array.findIndex(value=>value.toLowerCase()===item.toLowerCase())===index).sort((a, b) => a.localeCompare(b));

    return ['All', FAVORITES_FILTER, ...appCategories];
  }, [batches]);

  const filtered = batches.filter((batch) => {
    const favoriteKey = `${appSlug}:${batch.id}`;
    const isFavorite = favorites.includes(favoriteKey);
    const matchesCategory = category === 'All' || (category === FAVORITES_FILTER ? isFavorite : batch.category === category);
    const searchText = [batch.name, batch.category, batch.id].join(' ').toLowerCase();
    return matchesCategory && searchText.includes(query.trim().toLowerCase());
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

  function clearFilters() {
    setQuery('');
    setCategory('All');
  }

  if (!app) return <main className="site-shell"><p>App not found.</p><Link href="/">Back to directory</Link></main>;

  const favoriteCount = batches.filter((batch) => favorites.includes(`${appSlug}:${batch.id}`)).length;
  const managedBatchIds = new Set(managedBatches.map(batch => batch.id));

  const directorySection = (
    <section className={`app-batches batch-directory${embedded ? ' embedded-batch-directory' : ''}`}>
      <div className="section-heading">
        <div>
          <span className="section-kicker">{embedded ? 'BATCHES & COURSES' : app.name.toUpperCase()}</span>
          <h1>{embedded ? 'Available ' : 'Explore '}<span>batches.</span></h1>
          <p>Search batches or choose a category.</p>
        </div>
      </div>

      <label className="search-bar">
        <Search size={18} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search batches" aria-label="Search batches" />
      </label>

      <div className="directory-filters" aria-label="Batch categories">
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? 'filter-chip selected' : 'filter-chip'}
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
          >
            {item === FAVORITES_FILTER ? <><Heart size={13} /> Favorites ({favoriteCount})</> : item}
          </button>
        ))}
      </div>

      {filtered.length ? (
        <div className="batch-grid">
          {filtered.map((batch) => {
            const favoriteKey = `${appSlug}:${batch.id}`;
            const isFavorite = favorites.includes(favoriteKey);
            return (
              <article className="batch-card" key={batch.id}>
                <a className="batch-card-main" href={managedBatchIds.has(batch.id) ? '#managed-batch' : `/apps/${app.slug}/batches/${batch.id}`} onClick={event => { if(managedBatchIds.has(batch.id)){event.preventDefault();setSelectedManagedBatch(batch);setManagedTab('details');} }}>
                  <div className="batch-thumbnail">
                    {batch.thumbnail ? <img src={batch.thumbnail} alt="" loading="lazy" /> : <BookOpen size={30} />}
                    <span>#{batch.batchCode ? batch.batchCode.replace(/^SWB-/i,'').replace(/-/g,'').slice(0,8).toUpperCase() : batch.id.slice(0,8).toUpperCase()}</span>
                  </div>
                  <div className="batch-card-info">
                    <h2>{batch.name}</h2>
                    <span className="batch-category-label">{batch.category || 'General'}</span>
                    <div className="batch-price">
                      {batch.discountedPrice !== undefined ? (
                        <>
                          <strong>₹{batch.discountedPrice.toLocaleString('en-IN')}</strong>
                          {batch.originalPrice !== undefined && batch.originalPrice > batch.discountedPrice && <del>₹{batch.originalPrice.toLocaleString('en-IN')}</del>}
                        </>
                      ) : batch.originalPrice !== undefined ? (
                        <strong>{batch.originalPrice===0?'Free':`₹${batch.originalPrice.toLocaleString('en-IN')}`}</strong>
                      ) : <strong>Free</strong>}
                    </div>
                    <span className="batch-access">Access Batch <ChevronRight size={16} /></span>
                  </div>
                </a>
                <button
                  className={isFavorite ? 'batch-favorite saved' : 'batch-favorite'}
                  aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                  aria-pressed={isFavorite}
                  onClick={() => toggleFavorite(batch.id)}
                >
                  <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} />
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="app-empty-state">
          <div className="empty-book"><BookOpen size={25} /></div>
          <h2>{query ? 'No matching batches' : category === FAVORITES_FILTER ? 'No favorite batches yet' : 'Batches will appear here'}</h2>
          <p>{query ? 'Try a different search term.' : category === FAVORITES_FILTER ? 'Tap the heart on a batch to add it to Favorites.' : `Published batches added to ${app.name} will appear here.`}</p>
          {(query || category !== 'All') && <button className="back-home-cta" onClick={clearFilters}>Clear filters</button>}
        </div>
      )}
      {selectedManagedBatch && <div className="managed-batch-overlay" role="dialog" aria-modal="true" aria-label={selectedManagedBatch.name}>
        <div className="managed-batch-dialog">
          <div className="managed-batch-header"><div><span className="section-kicker">BATCH · {selectedManagedBatch.id.slice(0,8)}</span><h2>{selectedManagedBatch.name}</h2></div><button type="button" className="owner-sheet-close" onClick={() => setSelectedManagedBatch(null)} aria-label="Close batch">×</button></div>
          <div className="batch-page-tabs"><button type="button" className={managedTab==='details'?'batch-page-tab active':'batch-page-tab'} onClick={()=>setManagedTab('details')}>Batch Details</button><button type="button" className={managedTab==='content'?'batch-page-tab active':'batch-page-tab'} onClick={()=>setManagedTab('content')}>Batch Content</button></div>
          {managedTab==='details'?<div className="batch-details-empty" aria-label="Batch Details currently empty" />:<BatchContentClient appSlug={appSlug} batch={selectedManagedBatch}/>}
        </div>
      </div>}
    </section>
  );

  if (embedded) return directorySection;

  return (
    <main className="site-shell app-site">
      <header className="topbar app-topbar">
        <Link className="brand" href="/">
          <span className="brand-symbol"><BookOpen size={20} /></span>
          <span className="brand-name">BEAT <b>VERSE</b><small>YOUR LEARNING UNIVERSE</small></span>
        </Link>
        <Link className="back-link" href={`/apps/${app.slug}`}><ArrowLeft size={16} /> {app.name}</Link>
      </header>
      {directorySection}
    </main>
  );
}
