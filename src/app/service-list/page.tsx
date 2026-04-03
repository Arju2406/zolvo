'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getPopularServicesService } from '@/services/homepageService';
import type { PopularServiceItem, PopularServiceListResponseModel } from '@/services/models/homepageModel';

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const Sk = ({ w = '100%', h = '14px', r = '6px' }: { w?: string; h?: string; r?: string }) => (
  <div style={{ width: w, height: h, borderRadius: r, background: 'linear-gradient(90deg,#efefef 25%,#e2e2e2 50%,#efefef 75%)', backgroundSize: '200% 100%', animation: 'sk_sh 1.4s infinite' }} />
);

// ─── Star Rating ──────────────────────────────────────────────────────────────
const StarRating = ({ rating }: { rating: number }) => (
  <span style={{ display: 'inline-flex', gap: '2px' }}>
    {[1,2,3,4,5].map(i => (
      <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill={i <= Math.round(rating) ? '#f59e0b' : '#e5e7eb'} stroke="none">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    ))}
  </span>
);

// ─── Service Card ─────────────────────────────────────────────────────────────
const ServiceCard = ({ svc, onClick }: { svc: PopularServiceItem; onClick: () => void }) => (
  <div
    onClick={onClick}
    style={{ borderRadius: '14px', overflow: 'hidden', cursor: 'pointer', background: 'white', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', border: '1.5px solid transparent', transition: 'all 0.22s ease' }}
    onMouseEnter={e => {
      const el = e.currentTarget as HTMLDivElement;
      el.style.borderColor = '#ED0007';
      el.style.boxShadow   = '0 8px 24px rgba(237,0,7,0.12)';
      el.style.transform   = 'translateY(-4px)';
    }}
    onMouseLeave={e => {
      const el = e.currentTarget as HTMLDivElement;
      el.style.borderColor = 'transparent';
      el.style.boxShadow   = '0 1px 4px rgba(0,0,0,0.07)';
      el.style.transform   = '';
    }}
  >
    <div style={{ height: '180px', overflow: 'hidden', position: 'relative' }}>
      <img
        src={svc.categoryImage} alt={svc.categoryName}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.3s ease' }}
        onMouseEnter={e => { (e.target as HTMLImageElement).style.transform = 'scale(1.05)'; }}
        onMouseLeave={e => { (e.target as HTMLImageElement).style.transform = ''; }}
        onError={e => { (e.target as HTMLImageElement).src = 'https://placehold.co/300x180/f5f5f5/ccc?text=Service'; }}
      />
      <div style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', borderRadius: '20px', padding: '3px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="#f59e0b" stroke="none">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
        <span style={{ fontSize: '0.72rem', color: 'white', fontWeight: 700 }}>{svc.overallRating.toFixed(1)}</span>
      </div>
    </div>
    <div style={{ padding: '0.75rem 0.9rem 0.9rem' }}>
      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#1a1a1a', textTransform: 'capitalize', marginBottom: '0.4rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {svc.categoryName} Service
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <StarRating rating={svc.overallRating} />
          <span style={{ fontSize: '0.73rem', color: '#888' }}>({svc.totalReviews})</span>
        </div>
        <span style={{ fontSize: '0.72rem', color: '#ED0007', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '2px' }}>
          Book
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </span>
      </div>
    </div>
  </div>
);

// ─── Search Bar ───────────────────────────────────────────────────────────────
const SearchBar = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
  <div style={{ position: 'relative', maxWidth: '420px', width: '100%' }}>
    <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
      width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
    </svg>
    <input
      type="text" placeholder="Search services…" value={value}
      onChange={e => onChange(e.target.value)}
      style={{ width: '100%', padding: '0.65rem 2.2rem 0.65rem 2.5rem', border: '1.5px solid #e8e8e8', borderRadius: '12px', fontSize: '0.88rem', outline: 'none', background: 'white', color: '#1a1a1a', transition: 'border-color 0.2s' }}
      onFocus={e => { e.currentTarget.style.borderColor = '#ED0007'; }}
      onBlur={e =>  { e.currentTarget.style.borderColor = '#e8e8e8'; }}
    />
    {value && (
      <button onClick={() => onChange('')}
        style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', fontSize: '1rem', lineHeight: 1, padding: 0 }}>
        ×
      </button>
    )}
  </div>
);

// ─── Sort Select ──────────────────────────────────────────────────────────────
type SortKey = 'default' | 'rating_desc' | 'reviews_desc' | 'name_asc';

const SortSelect = ({ value, onChange }: { value: SortKey; onChange: (v: SortKey) => void }) => (
  <select
    value={value} onChange={e => onChange(e.target.value as SortKey)}
    style={{ padding: '0.62rem 2rem 0.62rem 0.85rem', border: '1.5px solid #e8e8e8', borderRadius: '12px', fontSize: '0.85rem', color: '#555', background: 'white', outline: 'none', cursor: 'pointer', WebkitAppearance: 'none', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center', minWidth: '150px' }}
  >
    <option value="default">Sort: Default</option>
    <option value="rating_desc">Highest Rated</option>
    <option value="reviews_desc">Most Reviewed</option>
    <option value="name_asc">Name A–Z</option>
  </select>
);

// ─── Auth Error Screen ────────────────────────────────────────────────────────
const AuthErrorScreen = ({ onLogin }: { onLogin: () => void }) => (
  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
    <div style={{ background: 'white', borderRadius: '20px', padding: '3rem 2.5rem', maxWidth: '420px', width: '100%', textAlign: 'center', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
      <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: '#fff5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
      </div>
      <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.3rem', fontWeight: 800, color: '#111' }}>Session Expired</h2>
      <p style={{ margin: '0 0 1.75rem', color: '#777', fontSize: '0.92rem', lineHeight: 1.6 }}>
        Your session has expired or is invalid. Please log in again to continue.
      </p>
      <button onClick={onLogin}
        style={{ width: '100%', padding: '0.85rem', background: '#ED0007', color: 'white', border: 'none', borderRadius: '10px', fontSize: '0.97rem', fontWeight: 700, cursor: 'pointer' }}>
        Go to Login
      </button>
    </div>
  </div>
);

// ─── Inner component (uses useSearchParams — must be inside Suspense) ─────────
function ServiceListInner() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const filterCatId  = searchParams.get('category');

  const [services,   setServices]   = useState<PopularServiceItem[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [authError,  setAuthError]  = useState(false);
  const [search,     setSearch]     = useState('');
  const [sort,       setSort]       = useState<SortKey>('default');

  const getUserId = () =>
    typeof window !== 'undefined' ? (localStorage.getItem('user_id') ?? '') : '';

  useEffect(() => {
    const userId = getUserId();
    // getPopularServicesService internally calls /webhomepage (public endpoint)
    // and extracts popular_service from the response — correct data, no auth required.
    getPopularServicesService(userId || undefined)
      .then((res: PopularServiceListResponseModel) => {
        if (res.isSuccess) {
          setServices(res.services);
        } else {
          const isAuth = /invalid|token|unauthorized|unauthenticated/i.test(res.message);
          if (isAuth) setAuthError(true);
          else setError(res.message || 'Failed to load services.');
        }
      })
      .catch(() => setError('Network error. Please try again.'))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Filter + sort ──────────────────────────────────────────────────────────
  const processed = (() => {
    let list = [...services];
    if (filterCatId)   list = list.filter(s => String(s.categoryId) === filterCatId);
    if (search.trim()) list = list.filter(s => s.categoryName.toLowerCase().includes(search.toLowerCase()));
    if (sort === 'rating_desc')  list.sort((a, b) => b.overallRating - a.overallRating);
    if (sort === 'reviews_desc') list.sort((a, b) => b.totalReviews  - a.totalReviews);
    if (sort === 'name_asc')     list.sort((a, b) => a.categoryName.localeCompare(b.categoryName));
    return list;
  })();

  const filteredCatName = filterCatId
    ? (services.find(s => String(s.categoryId) === filterCatId)?.categoryName ?? '')
    : '';

  const handleBook = useCallback((svc: PopularServiceItem) => {
    router.push(`/booking?category=${svc.categoryId}`);
  }, [router]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f5f5f5' }}>
      <Header />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>

        {authError ? (
          <AuthErrorScreen onLogin={() => router.push('/login')} />
        ) : (
          <>
            {/* ── Page Header ── */}
            <div style={{ background: 'white', borderBottom: '1px solid #f0f0f0', padding: '1.5rem 1rem 1.25rem' }}>
              <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <nav style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '0.75rem', fontSize: '0.8rem', color: '#999' }}>
                  <span style={{ cursor: 'pointer', color: '#ED0007', fontWeight: 600 }} onClick={() => router.push('/')}>Home</span>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2.5"><path d="m9 18 6-6-6-6"/></svg>
                  <span style={{ cursor: 'pointer', color: '#ED0007', fontWeight: 600 }} onClick={() => router.push('/category-list')}>Categories</span>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2.5"><path d="m9 18 6-6-6-6"/></svg>
                  <span style={{ color: '#555', textTransform: 'capitalize' }}>{filteredCatName || 'Services'}</span>
                </nav>

                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div>
                    <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 800, color: '#1a1a1a', textTransform: filteredCatName ? 'capitalize' : 'none' }}>
                      {filteredCatName ? `${filteredCatName} Services` : 'All Services'}
                    </h1>
                    {!loading && (
                      <p style={{ margin: '0.2rem 0 0', fontSize: '0.85rem', color: '#888' }}>
                        {processed.length} {processed.length === 1 ? 'service' : 'services'} available
                      </p>
                    )}
                  </div>
                  {filterCatId && (
                    <button onClick={() => router.push('/service-list')}
                      style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '0.45rem 0.85rem', background: '#fff0f0', border: '1px solid #ffd6d6', borderRadius: '20px', color: '#ED0007', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
                      Clear filter
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* ── Toolbar ── */}
            <div style={{ background: 'white', borderBottom: '1px solid #f0f0f0', padding: '0.75rem 1rem' }}>
              <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
                <SearchBar value={search} onChange={setSearch} />
                <SortSelect value={sort} onChange={setSort} />
              </div>
            </div>

            {/* ── Grid ── */}
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.75rem 1rem 3rem', width: '100%' }}>

              {error && (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#ED0007', fontWeight: 600 }}>{error}</div>
              )}

              {loading && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.1rem' }}>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} style={{ borderRadius: '14px', overflow: 'hidden', background: 'white' }}>
                      <Sk h="180px" r="0" />
                      <div style={{ padding: '0.75rem 0.9rem 0.9rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <Sk w="75%" h="14px" /><Sk w="50%" h="11px" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!loading && !error && processed.length === 0 && (
                <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#bbb' }}>
                  <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#ddd" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block', margin: '0 auto 1rem' }}>
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                    <polyline points="14,2 14,8 20,8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="12" y2="17"/>
                  </svg>
                  <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600 }}>
                    {search ? `No services match "${search}"` : 'No services available.'}
                  </p>
                  {search && (
                    <button onClick={() => setSearch('')}
                      style={{ marginTop: '0.75rem', background: 'none', border: 'none', color: '#ED0007', fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer' }}>
                      Clear search
                    </button>
                  )}
                </div>
              )}

              {!loading && !error && processed.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.1rem' }}>
                  {processed.map((svc, idx) => (
                    <div key={svc.categoryId} style={{ animation: 'fadeUp 0.35s ease both', animationDelay: `${Math.min(idx * 50, 500)}ms` }}>
                      <ServiceCard svc={svc} onClick={() => handleBook(svc)} />
                    </div>
                  ))}
                </div>
              )}

            </div>
          </>
        )}

      </main>
      <Footer />
    </div>
  );
}

// ─── Page export — Suspense required for useSearchParams in Next.js App Router ─
export default function ServiceListPage() {
  return (
    <>
      <style>{`
        @keyframes sk_sh  { to { background-position: -200% 0 } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }
        *, *::before, *::after { box-sizing: border-box; }
      `}</style>
      <Suspense>
        <ServiceListInner />
      </Suspense>
    </>
  );
}