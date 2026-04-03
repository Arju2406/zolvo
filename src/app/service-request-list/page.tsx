'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getServiceListService } from '@/services/bookingService';
import type { ServiceListItem } from '@/services/models/bookingModel';

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const Sk = ({ w = '100%', h = '14px', r = '6px' }: { w?: string; h?: string; r?: string }) => (
  <div style={{ width: w, height: h, borderRadius: r, background: 'linear-gradient(90deg,#f0f0f0 25%,#e4e4e4 50%,#f0f0f0 75%)', backgroundSize: '200% 100%', animation: 'sl_sk 1.4s infinite' }} />
);

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }: { status: string }) => {
  const s = (status ?? '').toUpperCase();
  const config: Record<string, { label: string; bg: string; color: string; border: string }> = {
    ACCEPTED  : { label: 'Accepted',    bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' },
    INPROGRESS: { label: 'In Progress', bg: '#fffbeb', color: '#d97706', border: '#fde68a' },
    CANCELLED : { label: 'Cancelled',  bg: '#fff5f5', color: '#ED0007', border: '#fecaca' },
    COMPLETED : { label: 'Completed',  bg: '#f0f9ff', color: '#0284c7', border: '#bae6fd' },
    PENDING   : { label: 'Pending',     bg: '#faf5ff', color: '#7c3aed', border: '#ddd6fe' },
  };
  const c = config[s] ?? { label: status, bg: '#f5f5f5', color: '#555', border: '#e5e5e5' };
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 10px', borderRadius: '20px', background: c.bg, color: c.color, border: `1px solid ${c.border}`, fontSize: '0.75rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: c.color, flexShrink: 0 }} />
      {c.label}
    </span>
  );
};

// ─── Format date ──────────────────────────────────────────────────────────────
const formatDate = (dateStr: string | null) => {
  if (!dateStr) return null;
  try {
    const d = new Date(dateStr);
    return {
      day    : d.getDate().toString(),
      month  : d.toLocaleDateString('en-US', { month: 'short' }),
      weekday: d.toLocaleDateString('en-US', { weekday: 'long' }),
    };
  } catch { return null; }
};

// ─── Service Card ─────────────────────────────────────────────────────────────
const ServiceCard = ({ item, onClick }: { item: ServiceListItem; onClick: () => void }) => {
  const date = formatDate(item.date);
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background  : 'white',
        borderRadius: '14px',
        border      : `1.5px solid ${hovered ? '#ED0007' : '#f0f0f0'}`,
        padding     : '1.1rem 1.25rem',
        cursor      : 'pointer',
        transition  : 'all 0.2s ease',
        boxShadow   : hovered ? '0 6px 20px rgba(237,0,7,0.08)' : '0 2px 8px rgba(0,0,0,0.04)',
        transform   : hovered ? 'translateY(-2px)' : 'none',
        display     : 'flex',
        alignItems  : 'center',
        gap         : '1rem',
      }}>
      {/* Date block */}
      <div style={{ flexShrink: 0, width: '64px',
minWidth: '64px', minHeight: '64px', background: date ? '#ED0007' : '#f5f5f5', borderRadius: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0.4rem' }}>
        {date ? (
          <>
            <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{date.month}</span>
            <span style={{ fontSize: '1.6rem', fontWeight: 900, color: 'white', lineHeight: 1 }}>{date.day}</span>
            <span style={{ fontSize: '0.58rem', fontWeight: 600, color: 'rgba(255,255,255,0.8)', textTransform: 'capitalize' }}>{date.weekday}</span>
          </>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
        )}
      </div>
      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: '0 0 0.3rem', fontSize: '0.88rem', fontWeight: 700, color: '#1a1a1a' }}>{item.bookingId}</p>
        <p style={{ margin: '0 0 0.2rem', fontSize: '0.76rem', color: '#999', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#bbb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Time Slot – {item.pickTime ?? '05:00PM'}
        </p>
        <p style={{ margin: 0, fontSize: '0.76rem', color: '#999', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#bbb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
          Payment – Paid
        </p>
      </div>
      {/* Status */}
      <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end',
minWidth: '80px', gap: '0.5rem' }}>
        <div style={{ fontSize: '0.68rem', color: '#bbb', fontWeight: 600 }}>Status</div>
        <StatusBadge status={item.status} />
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m9 18 6-6-6-6"/>
        </svg>
      </div>
    </div>
  );
};

// ─── Main ─────────────────────────────────────────────────────────────────────
function ServiceRequestListInner() {
  const router = useRouter();
  const [userId] = useState<string>(() =>
    typeof window !== 'undefined' ? (localStorage.getItem('user_id') ?? '') : ''
  );
  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending');
  const [pending,   setPending]   = useState<ServiceListItem[]>([]);
  const [completed, setCompleted] = useState<ServiceListItem[]>([]);
  const [loadingP,  setLoadingP]  = useState(true);
  const [loadingC,  setLoadingC]  = useState(true);
  const [errorP,    setErrorP]    = useState('');
  const [errorC,    setErrorC]    = useState('');

  const fetchList = useCallback(async (type: '1' | '2') => {
    return getServiceListService(userId, type);
  }, [userId]);

  useEffect(() => {
    setLoadingP(true);
    fetchList('1')
      .then(res => { if (res.isSuccess) setPending(res.services); else setErrorP(res.message); })
      .finally(() => setLoadingP(false));
  }, [fetchList]);

  useEffect(() => {
    setLoadingC(true);
    fetchList('2')
      .then(res => { if (res.isSuccess) setCompleted(res.services); else setErrorC(res.message); })
      .finally(() => setLoadingC(false));
  }, [fetchList]);

  const list    = activeTab === 'pending' ? pending   : completed;
  const loading = activeTab === 'pending' ? loadingP  : loadingC;
  const error   = activeTab === 'pending' ? errorP    : errorC;

  return (
    <>
      <style>{`
        @keyframes sl_sk { to { background-position: -200% 0 } }
        @keyframes sl_up { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        *, *::before, *::after { box-sizing: border-box; }
      `}</style>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f5f5f5' }}>
        <Header />
        <main style={{ flex: 1 }}>
          <div style={{ background: 'white', borderBottom: '1px solid #f0f0f0', padding: '1.25rem clamp(0.8rem,4vw,1.5rem) 0' }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
              <h1 style={{ margin: '0 0 1.1rem', fontSize: '1.3rem', fontWeight: 800, color: '#1a1a1a' }}>History of Service Requests</h1>
              <div style={{ display: 'flex', borderBottom: '2px solid #f0f0f0' }}>
                {(['pending', 'completed'] as const).map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    style={{ padding: '0.6rem clamp(0.8rem,3vw,1.5rem)', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.88rem', fontWeight: activeTab === tab ? 700 : 500, color: activeTab === tab ? '#ED0007' : '#888', borderBottom: activeTab === tab ? '2px solid #ED0007' : '2px solid transparent', marginBottom: '-2px', transition: 'all 0.15s', textTransform: 'capitalize' }}>
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: 'clamp(1rem,4vw,1.5rem)' }}>
            {error ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#ED0007', fontSize: '0.9rem' }}>{error}</div>
            ) : loading ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                {[1,2,3,4].map(i => (
                  <div key={i} style={{ background: 'white', borderRadius: '14px', padding: '1.1rem 1.25rem', display: 'flex',
alignItems: 'center',
gap: '1rem',
flexWrap: 'wrap' }}>
                    <Sk w="64px" h="64px" r="10px" />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <Sk w="60%" h="13px" /><Sk w="45%" h="11px" /><Sk w="40%" h="11px" />
                    </div>
                    <Sk w="80px" h="24px" r="20px" />
                  </div>
                ))}
              </div>
            ) : list.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 1rem', animation: 'sl_up .3s ease' }}>
                <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: '#fff5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                  </svg>
                </div>
                <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600, color: '#555' }}>No {activeTab} requests yet</p>
                <p style={{ margin: '0.4rem 0 0', fontSize: '0.82rem', color: '#aaa' }}>Your {activeTab} service requests will appear here</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem', animation: 'sl_up .3s ease' }}>
                {list.map(item => (
                  <ServiceCard key={item.id} item={item} onClick={() => router.push(`/service-provider-details?request_id=${item.id}`)} />
                ))}
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}

export default function ServiceRequestListPage() {
  return <Suspense><ServiceRequestListInner /></Suspense>;
}