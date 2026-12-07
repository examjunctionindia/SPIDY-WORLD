'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';

type JunctionBatch = {
  id: string;
  title: string;
  description: string;
  exam: string;
  access: string;
  thumbnailUrl: string | null;
};

const API_URL = 'https://spidy-junction-api.spidyjunctionofficial3.workers.dev';
const CATEGORIES = ['ALL', 'SSC', 'RAILWAY', 'BANKING', 'UPSC', 'OTHER EXAMS'];

function getCategory(exam: string) {
  const value = exam.toLowerCase();
  if (value.includes('ssc')) return 'SSC';
  if (value.includes('railway')) return 'RAILWAY';
  if (value.includes('bank')) return 'BANKING';
  if (value.includes('upsc')) return 'UPSC';
  return 'OTHER EXAMS';
}

export default function SpidyJunctionBatchListing() {
  const [batches, setBatches] = useState<JunctionBatch[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/v1/batches?limit=12&freeOnly=false`, { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(async response => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload?.error || 'Batches load nahi ho paye.');
        const rows = Array.isArray(payload?.data) ? payload.data : [];
        if (active) setBatches(rows.map((item: any) => ({
          id: String(item.id),
          title: String(item.title || 'Untitled batch'),
          description: String(item.description || ''),
          exam: String(item.exam || item.category || 'Other Exams'),
          access: String(item.access || 'Restricted'),
          thumbnailUrl: item.thumbnailUrl || item.thumbnail_url || item.thumbnail || item.imageUrl || null,
        })));
      })
      .catch(err => { if (active) setError(err instanceof Error ? err.message : 'Batches load nahi ho paye.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return batches.filter(batch =>
      (category === 'ALL' || getCategory(batch.exam) === category) &&
      (!q || `${batch.title} ${batch.exam} ${batch.description}`.toLowerCase().includes(q))
    );
  }, [batches, query, category]);

  return (
    <section aria-label="SPIDY JUNCTION batch listing" style={{ margin: '28px auto 34px', width: 'min(100% - 32px, 1120px)', color: 'var(--foreground, #fff)' }}>
      <div style={{ marginBottom: 15 }}>
        <p style={{ margin: 0, color: '#60a5fa', fontSize: 10, fontWeight: 800, letterSpacing: '2px' }}>SPIDY JUNCTION</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 5 }}>
          <h2 style={{ margin: 0, fontSize: 'clamp(22px, 4vw, 30px)', fontWeight: 900 }}>Explore Batches</h2>
          <span style={{ color: '#8b8b96', fontSize: 12 }}>{filtered.length} batches</span>
        </div>
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 50, padding: '0 14px', border: '1px solid #30303a', borderRadius: 15, background: '#111116' }}>
        <Search size={19} color="#8b8b96" />
        <input value={query} onChange={event => setQuery(event.target.value)} aria-label="Search batches" placeholder="Search batch, exam or description..." style={{ flex: 1, minWidth: 0, height: 48, border: 0, outline: 0, background: 'transparent', color: '#fff', fontSize: 14 }} />
        {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')} style={{ display: 'grid', placeItems: 'center', width: 30, height: 30, border: 0, borderRadius: '50%', background: '#252530', color: '#fff' }}><X size={16} /></button>}
      </label>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '13px 0 15px', scrollbarWidth: 'none' }}>
        {CATEGORIES.map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} style={{ flex: '0 0 auto', minHeight: 35, padding: '0 15px', border: `1px solid ${category === item ? '#2563eb' : '#30303a'}`, borderRadius: 999, background: category === item ? '#2563eb' : '#111116', color: category === item ? '#fff' : '#b4b4bf', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>{item}</button>)}
      </div>
      {loading && <p role="status" style={{ color: '#a1a1aa', fontSize: 13 }}>Published batches load ho rahe hain…</p>}
      {!loading && error && <p role="alert" style={{ padding: 14, border: '1px solid #6b2638', borderRadius: 12, color: '#fecdd3', fontSize: 13 }}>SPIDY JUNCTION batches load nahi ho paye. {error}</p>}
      {!loading && !error && filtered.length === 0 && <p style={{ padding: 16, border: '1px solid #30303a', borderRadius: 14, color: '#a1a1aa', fontSize: 13 }}>Is search/category mein batch nahi mila.</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 14 }}>
        {filtered.map(batch => <article key={batch.id} style={{ overflow: 'hidden', border: '1px solid #2d2d36', borderRadius: 17, background: '#0c0c11' }}>
          <div style={{ position: 'relative', display: 'grid', placeItems: 'center', height: 140, background: 'linear-gradient(135deg,#172b48,#26203b)' }}>
            {batch.thumbnailUrl ? <img src={batch.thumbnailUrl} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ color: '#dbeafe', fontSize: 46, fontWeight: 900 }}>{batch.exam.slice(0, 2).toUpperCase()}</span>}
            <span style={{ position: 'absolute', left: 12, top: 12, padding: '5px 9px', borderRadius: 999, background: 'rgba(255,255,255,.9)', color: '#1f2937', fontSize: 9, fontWeight: 900 }}>{batch.access.toUpperCase()}</span>
          </div>
          <div style={{ padding: 16 }}>
            <p style={{ margin: 0, color: '#60a5fa', fontSize: 10, fontWeight: 800, letterSpacing: 1 }}>{batch.exam.toUpperCase()}</p>
            <h3 style={{ margin: '8px 0', color: '#fff', fontSize: 17, lineHeight: 1.35, fontWeight: 800 }}>{batch.title}</h3>
            {batch.description && <p style={{ margin: '0 0 13px', color: '#a1a1aa', fontSize: 12, lineHeight: 1.6 }}>{batch.description}</p>}
            <a href={`https://spidy-junction.pages.dev/batch?id=${encodeURIComponent(batch.id)}`} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 42, border: '1px solid #284875', borderRadius: 11, background: '#111b2b', color: '#93c5fd', textDecoration: 'none', fontSize: 13, fontWeight: 800 }}>Open Batch <ArrowRight size={15} /></a>
          </div>
        </article>)}
      </div>
    </section>
  );
}
