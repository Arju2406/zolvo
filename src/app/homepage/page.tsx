'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Slide {
  id: number; title: string; description: string; image: string; position: number;
}
interface Category {
  id: number; name: string; image: string;
}
interface PopularService {
  category_id: number; category_name: string; category_image: string;
  overall_rating: string; total_reviews: number;
}
interface HomepageData {
  slides: Slide[]; categories: Category[]; popular_service: PopularService[];
}

// ─── Login Popup ──────────────────────────────────────────────────────────────
const LoginPopup = ({ open, onClose, onLogin }: { open: boolean; onClose: () => void; onLogin: () => void }) => {
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.52)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: '22px', padding: '2.5rem 2.25rem 2rem', width: '100%', maxWidth: '400px', margin: '1rem', boxShadow: '0 28px 64px rgba(0,0,0,0.2)', textAlign: 'center', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: '#f5f5f5', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555', fontSize: '1.1rem', fontWeight: 700 }}>×</button>
        <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'linear-gradient(135deg,#fff0f0,#ffd6d6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
        <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.4rem', fontWeight: 800, color: '#1a1a1a' }}>Login Required</h2>
        <p style={{ margin: '0 0 1.75rem', color: '#777', fontSize: '0.95rem', lineHeight: 1.6 }}>Please log in to access this section and enjoy all our services.</p>
        <button onClick={onLogin} style={{ width: '100%', padding: '0.9rem', background: '#ED0007', color: 'white', border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: 700, cursor: 'pointer', marginBottom: '0.75rem' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#c90006'; }}
          onMouseLeave={e => { e.currentTarget.style.background = '#ED0007'; }}>
          Login
        </button>
      </div>
    </div>
  );
};

// ─── Hero Slider ──────────────────────────────────────────────────────────────
const HeroSlider = ({ slides, isMobile }: { slides: Slide[]; isMobile: boolean }) => {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (slides.length <= 1) return;
    timerRef.current = setInterval(() => setCurrent(p => (p + 1) % slides.length), 4500);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [slides.length]);

  if (!slides.length) return null;

  return (
    <div style={{ position: 'relative', width: '100%', height: 'clamp(260px,45vw,480px)', overflow: 'hidden' }}>
      <style>{`@keyframes sl_in{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}`}</style>
      {slides.map((slide, i) => (
        <div key={slide.id} style={{ position: 'absolute', inset: 0, opacity: i === current ? 1 : 0, transition: 'opacity 0.6s ease', zIndex: i === current ? 1 : 0 }}>
          <img src={slide.image} alt={slide.title} style={{ width: '100%', height: isMobile ? '180px' : '100%', objectFit: 'cover', display: 'block' }}
            onError={e => { (e.target as HTMLImageElement).src = 'https://placehold.co/1200x480/cccccc/ffffff?text=Zolvo'; }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, zIndex: 2, padding: 'clamp(1.5rem,4vw,3rem)', animation: i === current ? 'sl_in 0.55s cubic-bezier(.22,1,.36,1)' : 'none' }}>
            <h1 style={{ margin: '0 0 0.5rem', fontSize: 'clamp(1.8rem,5vw,3.4rem)', fontWeight: 900, color: 'white', lineHeight: 1.1, textShadow: '0 2px 14px rgba(0,0,0,0.5)' }}>{slide.title}</h1>
            <p style={{ margin: 0, color: 'rgba(255,255,255,0.9)', fontSize: 'clamp(0.85rem,1.6vw,1.05rem)', lineHeight: 1.6, maxWidth: '480px', textShadow: '0 1px 6px rgba(0,0,0,0.4)' }}>{slide.description}</p>
          </div>
        </div>
      ))}
      {slides.length > 1 && ['left','right'].map(side => (
        <button key={side} onClick={() => setCurrent(side === 'left' ? (current - 1 + slides.length) % slides.length : (current + 1) % slides.length)}
          style={{ position: 'absolute', top: '50%', zIndex: 3, [side]: '1rem', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.18)', border: '1.5px solid rgba(255,255,255,0.4)', borderRadius: '50%', width: '42px', height: '42px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d={side === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'}/>
          </svg>
        </button>
      ))}
      {slides.length > 1 && (
        <div style={{ position: 'absolute', bottom: '1.2rem', left: '50%', transform: 'translateX(-50%)', zIndex: 3, display: 'flex', gap: '7px' }}>
          {slides.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)} style={{ width: i === current ? '24px' : '8px', height: '8px', borderRadius: '4px', padding: 0, border: 'none', background: i === current ? 'white' : 'rgba(255,255,255,0.5)', cursor: 'pointer', transition: 'all 0.35s ease' }} />
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Star Rating ──────────────────────────────────────────────────────────────
const StarRating = ({ rating }: { rating: number }) => (
  <span style={{ display: 'inline-flex', gap: '1px' }}>
    {[1,2,3,4,5].map(i => (
      <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill={i <= Math.floor(rating) ? '#f59e0b' : '#d1d5db'} stroke="none">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    ))}
  </span>
);

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const Sk = ({ w = '100%', h = '14px', r = '6px' }: { w?: string; h?: string; r?: string }) => (
  <div style={{ width: w, height: h, borderRadius: r, background: 'linear-gradient(90deg,#efefef 25%,#e2e2e2 50%,#efefef 75%)', backgroundSize: '200% 100%', animation: 'sk_sh 1.4s infinite' }} />
);

// ─── Section Header ───────────────────────────────────────────────────────────
const SectionHeader = ({ title, onSeeAll, isMobile }: { 
  title: string; 
  onSeeAll?: () => void; 
  isMobile: boolean 
}) => (
<div
  style={{
    display: 'flex',
    flexDirection: isMobile ? 'column' : 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    textAlign: isMobile ? 'center' : 'left',
    marginBottom: '2.5rem'
  }}>
    <h2 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 700, color: '#ED0007' }}>{title}</h2>
    {onSeeAll && (
      <button onClick={onSeeAll} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ED0007', fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '2px', padding: 0 }}>
        See all
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </button>
    )}
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function HomePage() {
  const router = useRouter();
  const [data,       setData]      = useState<HomepageData | null>(null);
  const [loading,    setLoading]   = useState(true);
  const [error,      setError]     = useState('');
  const [showPopup,  setShowPopup] = useState(false);
  const [isLoggedIn, setIsLoggedIn]= useState(false);


  const [screenWidth, setScreenWidth] = useState(
  typeof window !== 'undefined' ? window.innerWidth : 1200
);

useEffect(() => {
  const handleResize = () => setScreenWidth(window.innerWidth);
  window.addEventListener('resize', handleResize);
  return () => window.removeEventListener('resize', handleResize);
}, []);

const isMobile = screenWidth < 768;
const isTablet = screenWidth >= 768 && screenWidth < 1024;

  const syncAuth = useCallback(() => {
    if (typeof window !== 'undefined') setIsLoggedIn(!!localStorage.getItem('auth_token'));
  }, []);

  useEffect(() => {
    syncAuth();
    window.addEventListener('storage', syncAuth);
    window.addEventListener('focus', syncAuth);
    return () => { window.removeEventListener('storage', syncAuth); window.removeEventListener('focus', syncAuth); };
  }, [syncAuth]);

  useEffect(() => {
    fetch('http://18.188.82.54/zolvo/api/webhomepage')
      .then(r => r.json())
      .then(json => { if (json.status === 1) setData(json.data); else setError(json.message || 'Failed to load.'); })
      .catch(() => setError('Network error. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  const requireAuth = useCallback((path: string) => {
    if (isLoggedIn) router.push(path); else setShowPopup(true);
  }, [isLoggedIn, router]);

  const handleLogin = () => { setShowPopup(false); router.push('/login'); };

  return (
    <>
      <style>{`
        @keyframes sk_sh { to { background-position: -200% 0 } }
        *, *::before, *::after { box-sizing: border-box; }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f5f5f5' }}>
        <Header />

        <main style={{ flex: 1 }}>

          {/* ── Hero Slider ── */}
          {loading ? (
            <div style={{ width: '100%', height: 'clamp(260px,45vw,480px)', background: 'linear-gradient(90deg,#ddd 25%,#ccc 50%,#ddd 75%)', backgroundSize: '200% 100%', animation: 'sk_sh 1.4s infinite' }} />
          ) : error ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#ED0007', fontWeight: 600 }}>{error}</div>
          ) : (
            <HeroSlider slides={data?.slides ?? []} isMobile={isMobile} />
          )}

          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: isMobile ? '1rem' : '1.5rem 1rem' }}>

{/* ── Categories ── */}
<section style={{ margin: '4.5rem 0' }}>
  <SectionHeader
  title="Categories"
  onSeeAll={() => requireAuth('/category-list')}
  isMobile={isMobile}
/>
  {loading ? (
    <div style={{ display: 'grid', gridTemplateColumns: isMobile
  ? 'repeat(2, 1fr)'
  : isTablet
  ? 'repeat(3, 1fr)'
  : 'repeat(6, 1fr)', gap: '0.25rem', marginTop: '1.5rem' }}>
      {[1,2,3,4,5,6].map(i => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem' }}>
          <Sk w="160px" h="160px" r="50%" />
          <Sk w="70%" h="14px" />
        </div>
      ))}
    </div>
  ) : (
    <div style={{ display: 'grid', gridTemplateColumns: isMobile
  ? 'repeat(2, 1fr)'
  : isTablet
  ? 'repeat(3, 1fr)'
  : 'repeat(6, 1fr)', gap: '0.25rem', marginTop: '1.5rem' }}>
      {(data?.categories ?? []).slice(0, 6).map(cat => (
        <div
          key={cat.id}
          onClick={() => requireAuth(`/booking-page?category=${cat.id}&name=${encodeURIComponent(cat.name)}`)}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem', cursor: 'pointer', transition: 'transform 0.2s' }}
          onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-5px)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = ''; }}
        >
          <div style={{ width: isMobile ? '110px' : '160px',
height: isMobile ? '110px' : '160px', borderRadius: '50%', overflow: 'hidden', border: '3px solid #f0f0f0', boxShadow: '0 4px 12px rgba(0,0,0,0.10)', flexShrink: 0 }}>
            <img
              src={cat.image}
              alt={cat.name}
              style={{ width: '100%', height: isMobile ? '180px' : '100%', objectFit: 'cover' }}
              onError={e => { (e.target as HTMLImageElement).src = 'https://placehold.co/160x160/f0f0f0/999?text=?'; }}
            />
          </div>
          <span style={{ fontSize: '1rem', fontWeight: 700, color: '#333', textAlign: 'center', textTransform: 'capitalize', lineHeight: 1.3 }}>
            {cat.name || '—'}
          </span>
        </div>
      ))}
    </div>
  )}
</section>


            {/* ── Popular Service ── */}
<section style={{ margin: '4.5rem 0' }}>
  <SectionHeader title="Popular Service" isMobile={isMobile} />
  {loading ? (
    <div style={{ display: 'grid', gridTemplateColumns: isMobile
  ? 'repeat(1, 1fr)'
  : isTablet
  ? 'repeat(2, 1fr)'
  : 'repeat(3, 1fr)', gap: '1.5rem', marginTop: '1.5rem' }}>
      {[1,2,3].map(i => (
        <div key={i} style={{ borderRadius: '14px', overflow: 'hidden', background: 'white' }}>
          <Sk h="220px" r="14px 14px 0 0" />
          <div style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <Sk w="70%" h="14px" /><Sk w="50%" h="12px" />
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div style={{ display: 'grid', gridTemplateColumns: isMobile
  ? 'repeat(1, 1fr)'
  : isTablet
  ? 'repeat(2, 1fr)'
  : 'repeat(3, 1fr)', gap: '1.5rem', marginTop: '1.5rem' }}>
      {(data?.popular_service ?? []).slice(0, 3).map(svc => (
       <div 
  key={svc.category_id} 
  onClick={() => requireAuth(`/booking-page?category=${svc.category_id}&name=${encodeURIComponent(svc.category_name)}`)}

          style={{ borderRadius: '14px', overflow: 'hidden', cursor: 'pointer', background: 'white', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', transition: 'transform 0.2s, box-shadow 0.2s' }}
          onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-5px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 10px 28px rgba(0,0,0,0.13)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = ''; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'; }}>
          <div style={{ height: '220px', overflow: 'hidden' }}>
            <img src={svc.category_image} alt={svc.category_name}
              style={{ width: '100%', height: isMobile ? '180px' : '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.3s' }}
              onMouseEnter={e => { (e.target as HTMLImageElement).style.transform = 'scale(1.05)'; }}
              onMouseLeave={e => { (e.target as HTMLImageElement).style.transform = ''; }}
              onError={e => { (e.target as HTMLImageElement).src = 'https://placehold.co/400x220/f0f0f0/999?text=Service'; }} />
          </div>
          <div style={{ padding: '0.85rem 1rem 1rem' }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1a1a1a', textTransform: 'capitalize', marginBottom: '0.4rem' }}>
              {svc.category_name} Service
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <StarRating rating={Number(svc.overall_rating) || 0} />

<span>
  {(Number(svc.overall_rating) || 0).toFixed(1)} ({svc.total_reviews || 0} reviews)
</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )}
</section>
          </div>{/* end 1200px wrapper */}

<section
  style={{
    position: 'relative',
    width: '100%',
    overflow: 'visible',
    marginBottom: 0,
    minHeight: 'clamp(200px,30vw,320px)',
    display: 'flex'
  }}
>
  <img
    src="/img/ad-bg.png"
    alt=""
    style={{
      position: 'absolute',
      width: '100%',
      height: isMobile ? '100%' : '80%',
      left: 0,
      bottom: 0,
      objectFit: 'cover',
      objectPosition: 'center',
      zIndex: 0,
      display: 'block'
    }}
  />

  <div
    style={{
      position: 'relative',
      zIndex: 1,
      width: '100%',
      maxWidth: '1200px',
      margin: '0 auto',
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      textAlign: isMobile ? 'center' : 'left',
      padding: 'clamp(1.25rem,3vw,2rem) 1rem 0',
      gap: '1rem'
    }}
  >

    {/* Text Section */}
    <div
      style={{
        flex: 1,
        minWidth: '180px',
        paddingBottom: 'clamp(1.25rem,3vw,2rem)'
      }}
    >
      <h2
        style={{
          margin: '0 0 0.4rem',
          fontSize: 'clamp(1.3rem,3vw,2rem)',
          fontWeight: 900,
          color: 'white',
          lineHeight: 1.1,
          textShadow: '0 1px 8px rgba(0,0,0,0.5)'
        }}
      >
        DOWNLOAD APP
      </h2>

      <p
        style={{
          margin: '0 0 1.1rem',
          color: 'rgb(242, 237, 237)',
          fontSize: 'clamp(0.78rem,1.3vw,0.9rem)',
          lineHeight: 1.6,
          maxWidth: isMobile ? '100%' : '300px',
          textShadow: '0 1px 6px rgba(0,0,0,0.45)',
          fontWeight: 600
        }}
      >
        Get the Zolvo app and book home services faster. Available on Google Play and App Store.
      </p>

      {/* Store Buttons */}
      <a
        href="#"
        onMouseEnter={e => { e.currentTarget.style.opacity = '0.85'; }}
        onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
        style={{
          display: 'flex',
          gap: '0.6rem',
          justifyContent: isMobile ? 'center' : 'flex-start',
          flexWrap: 'wrap',
          transition: 'opacity 0.2s'
        }}
      >
        <img
          src="/img/googleplay.png"
          alt="Download on Google Play"
          style={{
            height: 'clamp(35px,5vw,55px)',
            width: 'auto',
            display: 'block',
            objectFit: 'contain'
          }}
        />

        <img
          src="/img/appstore.png"
          alt="Download on App Store"
          style={{
            height: 'clamp(35px,5vw,55px)',
            width: 'auto',
            display: 'block',
            objectFit: 'contain'
          }}
        />
      </a>
    </div>

    {/* Phone Image */}
    <div
      style={{
        flexShrink: 0,
        alignSelf: 'stretch',
        display: 'flex',
        alignItems: 'center',
        margin: 0,
        padding: 0
      }}
    >
      <img
        src="/img/app model.png"
        alt="Zolvo App"
        style={{
          height: isMobile ? '200px' : '100%',
          width: 'auto',
          objectFit: 'contain',
          display: 'block',
          margin: 0,
          padding: 0,
          marginTop: isMobile ? '10px' : '0'
        }}
      />
    </div>

  </div>
</section>

        </main>

        <Footer />
      </div>

      <LoginPopup open={showPopup} onClose={() => setShowPopup(false)} onLogin={handleLogin} />
    </>
  );
}