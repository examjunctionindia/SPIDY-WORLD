'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, BookOpen, ChevronRight, Search } from 'lucide-react';
import { getLearningApp } from '@/data/apps';
import { learningBatches } from '@/data/batches';

export default function BatchDirectoryPage() {
  const routeParams = useParams<{ appSlug: string }>();
  const appSlug = routeParams.appSlug;
  const app = getLearningApp(appSlug);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const batches = useMemo(() => learningBatches.filter((batch) => batch.appSlug === appSlug && batch.active), [appSlug]);
  const categories = ['All', ...Array.from(new Set(batches.map((batch) => batch.category)))];
  const filtered = batches.filter((batch) => (category === 'All' || batch.category === category) && batch.name.toLowerCase().includes(query.trim().toLowerCase()));
  if (!app) return <main className="site-shell"><p>App not found.</p><Link href="/">Back to directory</Link></main>;

  return <main className="site-shell app-site">
    <header className="topbar app-topbar"><Link className="brand" href="/"><span className="brand-symbol"><BookOpen size={20} /></span><span className="brand-name">BEAT <b>VERSE</b><small>YOUR LEARNING UNIVERSE</small></span></Link><Link className="back-link" href={`/apps/${app.slug}`}><ArrowLeft size={16}/> {app.name}</Link></header>
    <section className="app-batches batch-directory"><div className="section-heading"><div><span className="section-kicker">{app.name.toUpperCase()}</span><h1>Explore <span>batches.</span></h1><p>Choose a learning batch to view its overview and content.</p></div></div>
      <label className="search-bar"><Search size={18}/><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Search batches" aria-label="Search batches"/></label>
      <div className="directory-filters">{categories.map((item)=><button key={item} className={category===item?'filter-chip selected':'filter-chip'} onClick={()=>setCategory(item)}>{item}</button>)}</div>
      {filtered.length ? <div className="batch-grid">{filtered.map((batch)=><Link className="batch-card" key={batch.id} href={`/apps/${app.slug}/batches/${batch.id}`}>
        <div className="batch-thumbnail">{batch.thumbnail?<img src={batch.thumbnail} alt=""/>:<BookOpen size={30}/>}<span>#{batch.id.slice(0,8)}</span></div><div className="batch-card-info"><h2>{batch.name}</h2><div className="batch-price">{batch.discountedPrice!==undefined?<><strong>₹{batch.discountedPrice}</strong>{batch.originalPrice!==undefined&&batch.originalPrice>batch.discountedPrice&&<del>₹{batch.originalPrice}</del>}</>:batch.originalPrice!==undefined?<strong>₹{batch.originalPrice}</strong>:<strong>Free</strong>}</div><span className="batch-access">Access Batch <ChevronRight size={16}/></span></div>
      </Link>)}</div> : <div className="app-empty-state"><div className="empty-book"><BookOpen size={25}/></div><h2>{query?'No matching batches':'Batches will appear here'}</h2><p>{query?'Try a different search term.':`No published batches have been added to ${app.name} yet.`}</p>{query&&<button className="back-home-cta" onClick={()=>setQuery('')}>Clear search</button>}</div>}
    </section>
  </main>;
}
