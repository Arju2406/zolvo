'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getCategoriesService } from '@/services/homepageService';
import type { CategoryItem, CategoryListResponseModel } from '@/services/models/homepageModel';

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  *, *::before, *::after { box-sizing: border-box; }

  @keyframes sk_sh  { to { background-position: -200% 0; } }
  @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }

  .cl-sk {
    background: linear-gradient(90deg, #efefef 25%, #e2e2e2 50%, #efefef 75%);
    background-size: 200% 100%;
    animation: sk_sh 1.4s infinite;
    border-radius: 4px;
  }

  /* ── Page header ── */
  .cl-page-hdr {
    background: white;
    border-bottom: 1px solid #f0f0f0;
    padding: 1.25rem 1rem 1rem;
  }
  .cl-page-hdr-inner {
    max-width: 1200px;
    margin: 0 auto;
  }
  .cl-breadcrumb {
    display: flex;
    align-items: center;
    gap: 5px;
    margin-bottom: 0.75rem;
    font-size: 0.78rem;
    color: #999;
  }
  .cl-title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  /* ── Search ── */
  .cl-search-wrap {
    position: relative;
    width: 320px;
    flex-shrink: 0;
  }
  .cl-search-input {
    width: 100%;
    padding: 0.6rem 1rem 0.6rem 2.5rem;
    border: 1.5px solid #e8e8e8;
    border-radius: 10px;
    font-size: 0.9rem;
    outline: none;
    background: white;
    color: #1a1a1a;
    transition: border-color 0.18s;
  }
  .cl-search-input:focus { border-color: #ED0007; }
  .cl-search-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
  }

  /* ── Grid ── */
  .cl-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 0.5rem;
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem 1rem 3rem;
  }

  /* ── Card ── */
  .cl-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
    padding: 0.6rem 0.25rem;
    border-radius: 12px;
    transition: transform 0.2s;
  }
  .cl-card:hover { transform: translateY(-5px); }

  .cl-card-img {
    width: 140px;
    height: 140px;
    border-radius: 50%;
    overflow: hidden;
    border: 3px solid #f0f0f0;
    box-shadow: 0 4px 12px rgba(0,0,0,0.09);
    flex-shrink: 0;
  }
  .cl-card-img img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .cl-card-name {
    font-size: 0.92rem;
    font-weight: 700;
    color: #333;
    text-align: center;
    text-transform: capitalize;
    line-height: 1.3;
  }

  /* ── Skeleton card ── */
  .cl-sk-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    padding: 0.6rem 0.25rem;
  }

  /* ── Empty / error ── */
  .cl-empty {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 4rem 1rem;
    color: #aaa;
    gap: 0.75rem;
    text-align: center;
  }

  /* ── TABLET (768–1023px): 3 columns ── */
  @media (min-width: 768px) and (max-width: 1023px) {
    .cl-grid {
      grid-template-columns: repeat(3, 1fr);
      padding: 1.5rem 1rem 2.5rem;
      gap: 0.5rem;
    }
    .cl-card-img { width: 130px; height: 130px; }
  }

  /* ── MOBILE (< 768px): 2 columns ── */
  @media (max-width: 767px) {
    .cl-page-hdr { padding: 1rem 0.875rem 0.875rem; }

    .cl-title-row { flex-direction: column; align-items: flex-start; }

    .cl-search-wrap { width: 100%; }

    .cl-grid {
      grid-template-columns: repeat(2, 1fr);
      gap: 0.5rem;
      padding: 1rem 0.75rem 2rem;
    }

    /* Circle: fill ~40vw so two fit comfortably */
    .cl-card-img {
      width: min(40vw, 150px);
      height: min(40vw, 150px);
    }

    .cl-card {
      padding: 0.5rem 0.1rem;
    }

    .cl-card-name {
      font-size: 0.82rem;
    }
  }
`;

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const SkCard = () => (
  <div className="cl-sk-card">
    <div className="cl-sk" style={{ width:'min(40vw,140px)', height:'min(40vw,140px)', borderRadius:'50%' }} />
    <div className="cl-sk" style={{ width:'65%', height:'12px' }} />
  </div>
);

// ─── Category Card ────────────────────────────────────────────────────────────
const CategoryCard = ({ cat, onClick }: { cat: CategoryItem; onClick: () => void }) => (
  <div className="cl-card" onClick={onClick}>
    <div className="cl-card-img">
      <img
        src={cat.image}
        alt={cat.name}
        onError={e => { (e.target as HTMLImageElement).src = 'https://placehold.co/160x160/f0f0f0/999?text=?'; }}
      />
    </div>
    <span className="cl-card-name">{cat.name || '—'}</span>
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function CategoryListPage() {
  const router = useRouter();

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [search,     setSearch]     = useState('');
  const [authError,  setAuthError]  = useState(false);

  const getUserId = () =>
    typeof window !== 'undefined' ? (localStorage.getItem('user_id') ?? '') : '';

  const fetchCategories = useCallback(async (q = '') => {
    setLoading(true);
    setError('');
    setAuthError(false);
    try {
      const res: CategoryListResponseModel = await getCategoriesService(getUserId() || undefined, q);
      if (res.isSuccess) {
        setCategories(res.categories);
      } else {
        if (/invalid|token|unauthorized|unauthenticated/i.test(res.message)) setAuthError(true);
        else setError(res.message || 'Failed to load categories.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const filtered = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const goToBooking = (cat: CategoryItem) =>
    router.push(`/booking-page?category=${cat.id}&name=${encodeURIComponent(cat.name)}`);

  // ── Auth error ────────────────────────────────────────────────────────────
  if (authError) return (
    <>
      <style>{CSS}</style>
      <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh', background:'#f5f5f5' }}>
        <Header />
        <main style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem 1rem' }}>
          <div style={{ background:'white', borderRadius:'20px', padding:'3rem 2rem', maxWidth:'400px', width:'100%', textAlign:'center', boxShadow:'0 4px 24px rgba(0,0,0,0.08)' }}>
            <div style={{ width:'68px', height:'68px', borderRadius:'50%', background:'#fff5f5', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1.25rem' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </div>
            <h2 style={{ margin:'0 0 0.5rem', fontSize:'1.25rem', fontWeight:800, color:'#111' }}>Session Expired</h2>
            <p style={{ margin:'0 0 1.5rem', color:'#777', fontSize:'0.9rem', lineHeight:1.6 }}>
              Your session has expired. Please log in again to continue.
            </p>
            <button onClick={() => router.push('/login')}
              style={{ width:'100%', padding:'0.85rem', background:'#ED0007', color:'white', border:'none', borderRadius:'10px', fontSize:'0.95rem', fontWeight:700, cursor:'pointer' }}>
              Go to Login
            </button>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );

  return (
    <>
      <style>{CSS}</style>
      <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh', background:'#f5f5f5' }}>
        <Header />

        <main style={{ flex:1 }}>

          {/* ── Page Header ── */}
          <div className="cl-page-hdr">
            <div className="cl-page-hdr-inner">

              {/* Breadcrumb */}
              <nav className="cl-breadcrumb">
                <span style={{ cursor:'pointer', color:'#ED0007', fontWeight:600 }} onClick={() => router.push('/')}>Home</span>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2.5"><path d="m9 18 6-6-6-6"/></svg>
                <span style={{ color:'#555' }}>Categories</span>
              </nav>

              {/* Title + search */}
              <div className="cl-title-row">
                <div>
                  <h1 style={{ margin:0, fontSize:'1.4rem', fontWeight:800, color:'#1a1a1a' }}>All Categories</h1>
                  {!loading && (
                    <p style={{ margin:'0.2rem 0 0', fontSize:'0.83rem', color:'#888' }}>
                      {filtered.length} {filtered.length === 1 ? 'category' : 'categories'} available
                    </p>
                  )}
                </div>

                <div className="cl-search-wrap">
                  <svg className="cl-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                  </svg>
                  <input
                    className="cl-search-input"
                    type="text"
                    placeholder="Search categories…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ── Grid ── */}
          <div className="cl-grid">

            {/* Error */}
            {error && (
              <div className="cl-empty" style={{ color:'#ED0007' }}>
                <p style={{ margin:0, fontWeight:600 }}>{error}</p>
                <button onClick={() => fetchCategories()}
                  style={{ marginTop:'0.5rem', padding:'0.55rem 1.2rem', background:'#ED0007', color:'white', border:'none', borderRadius:'8px', fontWeight:600, cursor:'pointer', fontSize:'0.88rem' }}>
                  Retry
                </button>
              </div>
            )}

            {/* Skeleton */}
            {loading && Array.from({ length: 12 }).map((_, i) => <SkCard key={i} />)}

            {/* Empty */}
            {!loading && !error && filtered.length === 0 && (
              <div className="cl-empty">
                <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#ddd" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                <p style={{ margin:0, fontSize:'0.93rem', fontWeight:600 }}>
                  No categories found{search ? ` for "${search}"` : '.'}
                </p>
              </div>
            )}

            {/* Cards */}
            {!loading && !error && filtered.map((cat, idx) => (
              <div
                key={cat.id}
                style={{ animation:'fadeUp 0.32s ease both', animationDelay:`${Math.min(idx * 28, 360)}ms` }}
              >
                <CategoryCard cat={cat} onClick={() => goToBooking(cat)} />
              </div>
            ))}

          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}