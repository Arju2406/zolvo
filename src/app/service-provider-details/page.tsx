'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getServiceDetailService, submitRatingService } from '@/services/bookingService';
import type { ServiceDetailItem } from '@/services/models/bookingModel';

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  *, *::before, *::after { box-sizing: border-box; }

  @keyframes sd_sk    { to { background-position: -200% 0; } }
  @keyframes sd_up    { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes sd_orbit { to { transform: rotate(360deg); } }
  @keyframes sd_pulse { 0%,100%{ transform:scale(1) } 50%{ transform:scale(1.08) } }
  @keyframes sd_pop   { 0%{opacity:0;transform:scale(.93)} 60%{transform:scale(1.03)} 100%{opacity:1;transform:scale(1)} }
  @keyframes swal_in        { from{opacity:0} to{opacity:1} }
  @keyframes swal_out       { from{opacity:1} to{opacity:0} }
  @keyframes swal_card_in   { from{opacity:0;transform:scale(.8) translateY(20px)} to{opacity:1;transform:scale(1) translateY(0)} }
  @keyframes swal_card_out  { from{opacity:1;transform:scale(1)} to{opacity:0;transform:scale(.85) translateY(-12px)} }
  @keyframes swal_bounce    { 0%{transform:scale(0)} 60%{transform:scale(1.15)} 80%{transform:scale(.95)} 100%{transform:scale(1)} }
  @keyframes swal_stars     { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
  @keyframes swal_progress  { from{width:100%} to{width:0%} }

  .contact-link {
    display: inline-flex; align-items: center; gap: 8px;
    font-size: 0.85rem; font-weight: 600; color: #1a1a1a;
    text-decoration: none; transition: color .15s;
  }
  .contact-link:hover { color: #ED0007; }

  /* ── Page header ── */
  .sd-page-hdr {
    background: white;
    border-bottom: 1px solid #f0f0f0;
    padding: 1rem 1.5rem 0.9rem;
  }
  .sd-page-hdr-inner {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  /* ── Content wrapper ── */
  .sd-content {
    max-width: 1200px;
    margin: 0 auto;
    padding: 1.5rem;
  }

  /* ── Skeleton grid: 2 cols desktop ── */
  .sd-sk-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
    animation: sd_up .3s ease;
  }

  /* ── Main detail grid: left + right ── */
  .sd-detail-grid {
    display: grid;
    grid-template-columns: 1fr 1.6fr;
    gap: 1.5rem;
    animation: sd_up .3s ease;
  }

  /* ── Left / right columns ── */
  .sd-left  { display: flex; flex-direction: column; gap: 1rem; }
  .sd-right { background: white; border-radius: 14px; padding: 1.5rem 1.75rem; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }

  /* ── Cards ── */
  .sd-card {
    background: white;
    border-radius: 14px;
    padding: 1.25rem;
    box-shadow: 0 1px 4px rgba(0,0,0,0.05);
  }

  /* ── TABLET (≤ 900px): collapse to single column ── */
  @media (max-width: 900px) {
    .sd-detail-grid {
      grid-template-columns: 1fr;
    }
    .sd-sk-grid {
      grid-template-columns: 1fr;
    }
    /* Right column comes second visually — already in DOM order */
    .sd-right {
      padding: 1.25rem;
    }
  }

  /* ── MOBILE (≤ 600px) ── */
  @media (max-width: 600px) {
    .sd-page-hdr  { padding: 0.85rem 1rem 0.8rem; }
    .sd-content   { padding: 1rem 0.75rem 1.5rem; }
    .sd-detail-grid { gap: 0.85rem; }
    .sd-card      { padding: 1rem; }
    .sd-right     { padding: 1rem; }

    /* Page header: title shrinks */
    .sd-page-hdr-inner h1 { font-size: 1rem !important; }

    /* Status badge to right on mobile */
    .sd-page-hdr-inner { gap: 0.5rem; }
  }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const hasProvider = (d: ServiceDetailItem) => {
  const s = (d.status ?? '').toUpperCase();
  return (s === 'ACCEPTED' || s === 'COMPLETED') && !!d.providerName;
};
const isCompleted = (d: ServiceDetailItem) =>
  (d.status ?? '').toUpperCase() === 'COMPLETED';

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const Sk = ({ w = '100%', h = '14px', r = '6px' }: { w?: string; h?: string; r?: string }) => (
  <div style={{ width: w, height: h, borderRadius: r, background: 'linear-gradient(90deg,#f0f0f0 25%,#e4e4e4 50%,#f0f0f0 75%)', backgroundSize: '200% 100%', animation: 'sd_sk 1.4s infinite' }} />
);

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }: { status: string }) => {
  const s = (status ?? '').toUpperCase();
  const cfg: Record<string, { label: string; bg: string; color: string; border: string }> = {
    ACCEPTED  : { label: 'Accepted',    bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' },
    INPROGRESS: { label: 'In Progress', bg: '#fffbeb', color: '#d97706', border: '#fde68a' },
    CANCELLED : { label: 'Cancelled',   bg: '#fff5f5', color: '#ED0007', border: '#fecaca' },
    COMPLETED : { label: 'Completed',   bg: '#f0f9ff', color: '#0284c7', border: '#bae6fd' },
    PENDING   : { label: 'Pending',     bg: '#faf5ff', color: '#7c3aed', border: '#ddd6fe' },
  };
  const c = cfg[s] ?? { label: status, bg: '#f5f5f5', color: '#555', border: '#e5e5e5' };
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:'5px', padding:'4px 12px', borderRadius:'20px', background:c.bg, color:c.color, border:`1.5px solid ${c.border}`, fontSize:'0.78rem', fontWeight:700, flexShrink:0 }}>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={c.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m20 6-11 11-5-5"/>
      </svg>
      {c.label}
    </span>
  );
};

// ─── Detail Row ───────────────────────────────────────────────────────────────
const DetailRow = ({ label, value }: { label: string; value: string | null | undefined }) => {
  if (!value) return null;
  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <p style={{ margin:'0 0 0.3rem', fontSize:'0.78rem', fontWeight:700, color:'#aaa', textTransform:'uppercase', letterSpacing:'0.06em' }}>{label}</p>
      <p style={{ margin:0, fontSize:'0.95rem', fontWeight:600, color:'#1a1a1a' }}>{value}</p>
    </div>
  );
};

// ─── Star Rating (display) ────────────────────────────────────────────────────
const StarRating = ({ rating }: { rating: number }) => (
  <span style={{ display:'inline-flex', gap:'1px' }}>
    {[1,2,3,4,5].map(i => (
      <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill={i <= Math.floor(rating) ? '#f59e0b' : '#e5e5e5'} stroke="none">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    ))}
  </span>
);

// ─── Sweet Alert ─────────────────────────────────────────────────────────────
const ReviewSuccessAlert = ({ stars, onClose }: { stars: number; onClose: () => void }) => {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const e1 = setTimeout(() => setVisible(false), 2000);
    const e2 = setTimeout(onClose, 2400);
    return () => { clearTimeout(e1); clearTimeout(e2); };
  }, [onClose]);

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.45)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:9999, padding:'1rem', animation: visible ? 'swal_in .25s ease' : 'swal_out .4s ease forwards' }}>
      <div style={{ background:'white', borderRadius:'20px', padding:'2.25rem 2rem 1.9rem', width:'100%', maxWidth:'340px', display:'flex', flexDirection:'column', alignItems:'center', gap:'0.85rem', boxShadow:'0 24px 60px rgba(0,0,0,0.22)', textAlign:'center', animation: visible ? 'swal_card_in .3s cubic-bezier(.34,1.56,.64,1)' : 'swal_card_out .35s ease forwards' }}>
        <div style={{ width:'72px', height:'72px', borderRadius:'50%', background:'linear-gradient(135deg,#16a34a,#22c55e)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 8px 24px rgba(22,163,74,0.35)', animation:'swal_bounce .5s cubic-bezier(.34,1.56,.64,1) .1s both' }}>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m20 6-11 11-5-5"/></svg>
        </div>
        <div>
          <p style={{ margin:'0 0 0.25rem', fontSize:'1.1rem', fontWeight:800, color:'#1a1a1a', lineHeight:1.3 }}>Thanks for your feedback!</p>
          <p style={{ margin:0, fontSize:'0.82rem', color:'#888', lineHeight:1.5 }}>Your review helps others find great service.</p>
        </div>
        {stars > 0 && (
          <div style={{ display:'flex', gap:'4px', animation:'swal_stars .4s ease .2s both' }}>
            {[1,2,3,4,5].map(i => (
              <svg key={i} width="22" height="22" viewBox="0 0 24 24" fill={i <= stars ? '#f59e0b' : '#e5e5e5'} stroke="none" style={{ filter: i <= stars ? 'drop-shadow(0 1px 3px rgba(245,158,11,0.5))' : 'none' }}>
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            ))}
          </div>
        )}
        <div style={{ width:'100%', height:'3px', borderRadius:'99px', background:'#f0f0f0', overflow:'hidden', marginTop:'0.25rem' }}>
          <div style={{ height:'100%', borderRadius:'99px', background:'linear-gradient(90deg,#16a34a,#22c55e)', animation:'swal_progress 2s linear forwards' }} />
        </div>
      </div>
    </div>
  );
};

// ─── Review Form ──────────────────────────────────────────────────────────────
function ReviewForm({ serviceId, userId, onSubmitted }: {
  serviceId  : number;
  userId     : string;
  onSubmitted: (stars: number, isSubmitted: boolean) => void;
}) {
  const [stars,       setStars]       = useState(0);
  const [hoverStar,   setHoverStar]   = useState(0);
  const [description, setDescription] = useState('');
  const [submitting,  setSubmitting]  = useState(false);
  const [submitError, setSubmitError] = useState('');

  const active = hoverStar > 0 ? hoverStar : stars;
  const labels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

  const handleSubmit = async () => {
    if (stars === 0) { setSubmitError('Please select a star rating.'); return; }
    setSubmitError('');
    setSubmitting(true);
    try {
      const res = await submitRatingService({ userId, serviceId, stars, description });
      if (res.isSuccess) onSubmitted(stars, res.isSubmitted);
      else setSubmitError(res.message || 'Failed to submit rating.');
    } catch {
      setSubmitError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
      {/* Stars */}
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'0.35rem' }}>
        <div style={{ display:'flex', gap:'3px' }}>
          {[1,2,3,4,5].map(i => (
            <button key={i} onClick={() => setStars(i)} onMouseEnter={() => setHoverStar(i)} onMouseLeave={() => setHoverStar(0)}
              style={{ background:'none', border:'none', cursor:'pointer', padding:'2px', transform: active >= i ? 'scale(1.2)' : 'scale(1)', transition:'transform .1s' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill={active >= i ? '#f59e0b' : '#e9ecef'} stroke={active >= i ? '#f59e0b' : '#ced4da'} strokeWidth="1"
                style={{ transition:'fill .1s,stroke .1s', filter: active >= i ? 'drop-shadow(0 1px 4px rgba(245,158,11,0.5))' : 'none', display:'block' }}>
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </button>
          ))}
        </div>
        <span style={{ fontSize:'0.74rem', fontWeight:700, color: active > 0 ? '#f59e0b' : '#ccc', minHeight:'15px', transition:'color .1s' }}>
          {active > 0 ? labels[active] : 'Tap a star to rate'}
        </span>
      </div>

      {/* Textarea */}
      <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Share your experience (optional)…" rows={3}
        style={{ width:'100%', resize:'none', padding:'0.7rem 0.85rem', border:'1.5px solid #f0f0f0', borderRadius:'10px', fontSize:'0.82rem', color:'#333', lineHeight:1.6, outline:'none', fontFamily:'inherit', background:'#fafafa', transition:'border-color .15s' }}
        onFocus={e => { e.target.style.borderColor = '#ED0007'; }}
        onBlur={e  => { e.target.style.borderColor = '#f0f0f0'; }} />

      {submitError && <p style={{ margin:0, fontSize:'0.74rem', color:'#ED0007', fontWeight:600 }}>{submitError}</p>}

      <button onClick={handleSubmit} disabled={submitting}
        style={{ width:'100%', padding:'0.72rem', background: submitting ? '#f5a0a3' : '#ED0007', color:'white', border:'none', borderRadius:'10px', fontSize:'0.85rem', fontWeight:700, cursor: submitting ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'7px', transition:'background .15s' }}
        onMouseEnter={e => { if (!submitting) (e.currentTarget as HTMLButtonElement).style.background = '#c9000a'; }}
        onMouseLeave={e => { if (!submitting) (e.currentTarget as HTMLButtonElement).style.background = '#ED0007'; }}>
        {submitting ? (
          <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ animation:'sd_orbit 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Submitting…</>
        ) : (
          <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m20 6-11 11-5-5"/></svg>Submit Review</>
        )}
      </button>
    </div>
  );
}

// ─── Waiting for Provider ─────────────────────────────────────────────────────
const WaitingForProvider = () => {
  const [dots, setDots] = useState('');
  useEffect(() => {
    const t = setInterval(() => setDots(d => d.length >= 3 ? '' : d + '.'), 500);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:'1.25rem 0.5rem 0.75rem', animation:'sd_up .4s ease' }}>
      <div style={{ position:'relative', width:'72px', height:'72px', marginBottom:'1rem' }}>
        <div style={{ position:'absolute', inset:'-8px',  border:'2.5px solid transparent', borderTopColor:'#ED0007',            borderRadius:'50%', animation:'sd_orbit 1.4s linear infinite' }} />
        <div style={{ position:'absolute', inset:'-15px', border:'2px solid transparent',   borderTopColor:'rgba(237,0,7,0.18)', borderRadius:'50%', animation:'sd_orbit 2.2s linear infinite reverse' }} />
        <div style={{ position:'absolute', inset:0, background:'#ED0007', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', animation:'sd_pulse 2s ease-in-out infinite' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
        </div>
      </div>
      <p style={{ margin:'0 0 0.2rem', fontSize:'0.92rem', fontWeight:800, color:'#1a1a1a', textAlign:'center' }}>Finding a Provider{dots}</p>
      <p style={{ margin:0, fontSize:'0.75rem', color:'#aaa', textAlign:'center', lineHeight:1.5 }}>We&apos;re looking for the best provider for your request</p>
    </div>
  );
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
const formatDateTime = (datetime: string | null, pickTime: string | null): string | null => {
  if (!datetime && !pickTime) return null;
  const parts: string[] = [];
  if (datetime) {
    try { parts.push(new Date(datetime).toLocaleDateString('en-GB', { day:'2-digit', month:'short', weekday:'long' })); } catch {}
  }
  if (pickTime) parts.push(`– ${pickTime}`);
  return parts.join(' ') || null;
};

const addressTypeLabel = (type: string | null): string => {
  if (!type) return '';
  const map: Record<string,string> = { '1':'Home', '2':'Office', '4':'Others', 'HOME':'Home', 'OFFICE':'Office', 'OTHERS':'Others' };
  return map[type.toUpperCase()] ?? map[type] ?? type;
};

// ─── Inner ────────────────────────────────────────────────────────────────────
function ServiceDetailInner() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const requestId    = searchParams.get('request_id') ?? '';

  const [userId] = useState<string>(() =>
    typeof window !== 'undefined' ? (localStorage.getItem('user_id') ?? '') : ''
  );

  const [detail,         setDetail]         = useState<ServiceDetailItem | null>(null);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState('');
  const [reviewState,    setReviewState]    = useState<'idle' | 'alert' | 'done'>('idle');
  const [submittedStars, setSubmittedStars] = useState(0);

  useEffect(() => {
    if (!requestId) { setError('Invalid request.'); setLoading(false); return; }
    getServiceDetailService(userId, requestId)
      .then(res => {
        if (!res.isSuccess || !res.data) { setError(res.message || 'Failed to load detail.'); return; }
        setDetail(res.data);
        if (res.data.reviewStatus === 1) setReviewState('done');
      })
      .catch(() => setError('Network error. Please try again.'))
      .finally(() => setLoading(false));
  }, [requestId, userId]);

  const dateTimeStr = detail ? formatDateTime(detail.datetime, detail.pickTime) : null;
  const firstImage  = detail?.referenceImages?.[0] ?? null;

  const handleReviewSubmitted = (stars: number, isSubmitted: boolean) => {
    setSubmittedStars(stars);
    setReviewState(isSubmitted ? 'alert' : 'done');
  };

  return (
    <>
      <style>{CSS}</style>

      {reviewState === 'alert' && (
        <ReviewSuccessAlert stars={submittedStars} onClose={() => setReviewState('done')} />
      )}

      <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh', background:'#f5f5f5' }}>
        <Header />

        <main style={{ flex:1 }}>

          {/* ── Page header ── */}
          <div className="sd-page-hdr">
            <div className="sd-page-hdr-inner">
              <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', minWidth:0 }}>
                <button onClick={() => router.back()}
                  style={{ width:'34px', height:'34px', borderRadius:'50%', border:'none', background:'#f5f5f5', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5"/><path d="m12 5-7 7 7 7"/>
                  </svg>
                </button>
                <h1 style={{ margin:0, fontSize:'1.2rem', fontWeight:800, color:'#1a1a1a', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                  Service Request Details
                </h1>
              </div>
              {detail && <StatusBadge status={detail.status} />}
            </div>
          </div>

          {/* ── Content ── */}
          <div className="sd-content">

            {error ? (
              <div style={{ textAlign:'center', padding:'3rem', color:'#ED0007', fontSize:'0.9rem' }}>{error}</div>

            ) : loading ? (
              <div className="sd-sk-grid">
                <div style={{ background:'white', borderRadius:'14px', padding:'1.5rem', display:'flex', flexDirection:'column', gap:'1rem' }}>
                  <Sk h="100px" r="12px" /><Sk h="80px" r="12px" />
                  <Sk w="60%" h="14px" /><Sk w="80%" h="14px" /><Sk w="50%" h="14px" />
                </div>
                <div style={{ background:'white', borderRadius:'14px', padding:'1.5rem', display:'flex', flexDirection:'column', gap:'1rem' }}>
                  {[1,2,3,4,5,6].map(i => (
                    <div key={i} style={{ display:'flex', flexDirection:'column', gap:'5px' }}>
                      <Sk w="40%" h="10px" /><Sk w="70%" h="14px" />
                    </div>
                  ))}
                </div>
              </div>

            ) : detail ? (
              <div className="sd-detail-grid">

                {/* ════ LEFT ════ */}
                <div className="sd-left">

                  {/* Provider card */}
                  <div className="sd-card">
                    <p style={{ margin:'0 0 0.85rem', fontSize:'0.78rem', fontWeight:700, color:'#aaa', textTransform:'uppercase', letterSpacing:'0.06em' }}>
                      Service Provider Details
                    </p>

                    {hasProvider(detail) ? (
                      <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>

                        {/* Avatar + name */}
                        <div style={{ display:'flex', alignItems:'center', gap:'0.85rem', padding:'0.85rem', background:'#fafafa', borderRadius:'10px', border:'1px solid #f0f0f0' }}>
                          <div style={{ width:'48px', height:'48px', borderRadius:'50%', background:'linear-gradient(135deg,#fecaca,#fff0f0)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, border:'2px solid #fecaca', overflow:'hidden' }}>
                            {detail.providerImage
                              ? <img src={detail.providerImage} alt={detail.providerName ?? ''} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                              : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                            }
                          </div>
                          <div style={{ flex:1, minWidth:0 }}>
                            <p style={{ margin:'0 0 0.2rem', fontSize:'0.9rem', fontWeight:700, color:'#1a1a1a' }}>{detail.providerName}</p>
                            {detail.providerRating && (
                              <div style={{ display:'flex', alignItems:'center', gap:'5px' }}>
                                <StarRating rating={parseFloat(detail.providerRating)} />
                                <span style={{ fontSize:'0.72rem', color:'#888' }}>
                                  {detail.providerRating}{detail.providerReviews != null && ` (${detail.providerReviews} Reviews)`}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Contact */}
                        {(detail.providerMobile || detail.providerEmail) && (
                          <div style={{ display:'flex', flexDirection:'column', gap:'0.55rem', padding:'0.85rem', background:'#fafafa', borderRadius:'10px', border:'1px solid #f0f0f0' }}>
                            {detail.providerMobile && (
                              <a href={`tel:${detail.providerMobile}`} className="contact-link">
                                <span style={{ width:'30px', height:'30px', borderRadius:'8px', background:'#fff5f5', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.64 3.35 2 2 0 0 1 3.62 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.69a16 16 0 0 0 6 6l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                                </span>
                                {detail.providerMobile}
                              </a>
                            )}
                            {detail.providerMobile && detail.providerEmail && <div style={{ height:'1px', background:'#efefef' }} />}
                            {detail.providerEmail && (
                              <a href={`mailto:${detail.providerEmail}`} className="contact-link">
                                <span style={{ width:'30px', height:'30px', borderRadius:'8px', background:'#fff5f5', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2,4 12,13 22,4"/></svg>
                                </span>
                                {detail.providerEmail}
                              </a>
                            )}
                          </div>
                        )}

                        {/* Rating section */}
                        {isCompleted(detail) && reviewState !== 'done' && (
                          <>
                            <div style={{ display:'flex', alignItems:'center', gap:'8px', margin:'0.1rem 0' }}>
                              <div style={{ flex:1, height:'1px', background:'#f0f0f0' }} />
                              <div style={{ display:'inline-flex', alignItems:'center', gap:'5px', padding:'3px 10px', borderRadius:'20px', background:'#fff8e6', border:'1px solid #fde68a' }}>
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="#f59e0b" stroke="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                                <span style={{ fontSize:'0.68rem', fontWeight:700, color:'#d97706', textTransform:'uppercase', letterSpacing:'0.05em', whiteSpace:'nowrap' }}>Rate this Service</span>
                              </div>
                              <div style={{ flex:1, height:'1px', background:'#f0f0f0' }} />
                            </div>
                            <div style={{ animation:'sd_pop .3s ease' }}>
                              {reviewState === 'idle' && (
                                <ReviewForm serviceId={detail.id} userId={userId} onSubmitted={handleReviewSubmitted} />
                              )}
                              {reviewState === 'alert' && <div style={{ height:'48px' }} />}
                            </div>
                          </>
                        )}

                      </div>
                    ) : (
                      <WaitingForProvider />
                    )}
                  </div>

                  {/* Category */}
                  <div className="sd-card">
                    <div style={{ display:'flex', alignItems:'center', gap:'0.85rem' }}>
                      <div style={{ width:'50px', height:'50px', borderRadius:'10px', overflow:'hidden', border:'1px solid #f0f0f0', flexShrink:0, background:'#f5f5f5' }}>
                        {detail.categoryImage
                          ? <img src={detail.categoryImage} alt={detail.categoryName} style={{ width:'100%', height:'100%', objectFit:'cover' }} onError={e => { (e.target as HTMLImageElement).style.display='none'; }} />
                          : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg></div>
                        }
                      </div>
                      <p style={{ margin:0, fontSize:'0.92rem', fontWeight:700, color:'#1a1a1a', textTransform:'capitalize' }}>{detail.categoryName}</p>
                    </div>
                  </div>

                  {/* Booking ID */}
                  <div className="sd-card" style={{ display:'flex', alignItems:'center', gap:'0.65rem' }}>
                    <div style={{ width:'34px', height:'34px', borderRadius:'8px', background:'#fff5f5', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                    </div>
                    <div>
                      <p style={{ margin:'0 0 1px', fontSize:'0.7rem', color:'#aaa', fontWeight:600 }}>Booking ID</p>
                      <p style={{ margin:0, fontSize:'0.88rem', fontWeight:700, color:'#1a1a1a' }}>{detail.bookingId}</p>
                    </div>
                  </div>

                  {/* Reference image */}
                  {firstImage && (
                    <div className="sd-card">
                      <p style={{ margin:'0 0 0.75rem', fontSize:'0.78rem', fontWeight:700, color:'#aaa', textTransform:'uppercase', letterSpacing:'0.06em' }}>Reference Image</p>
                      <img src={firstImage} alt="Reference" style={{ width:'100%', borderRadius:'10px', objectFit:'cover', maxHeight:'180px' }}
                        onError={e => { (e.target as HTMLImageElement).style.display='none'; }} />
                    </div>
                  )}
                </div>

                {/* ════ RIGHT ════ */}
                <div className="sd-right">
                  <DetailRow label="Type of work"  value={detail.typeOfWork}   />
                  <DetailRow label="Floor Size"     value={detail.floorSize}    />
                  <DetailRow label="Property Type"  value={detail.propertyType} />

                  {detail.notes && (
                    <div style={{ marginBottom:'1.25rem' }}>
                      <p style={{ margin:'0 0 0.3rem', fontSize:'0.78rem', fontWeight:700, color:'#aaa', textTransform:'uppercase', letterSpacing:'0.06em' }}>Notes</p>
                      <p style={{ margin:0, fontSize:'0.92rem', color:'#444', lineHeight:1.65 }}>{detail.notes}</p>
                    </div>
                  )}

                  {detail.location && (
                    <div style={{ marginBottom:'1.25rem' }}>
                      <p style={{ margin:'0 0 0.3rem', fontSize:'0.78rem', fontWeight:700, color:'#aaa', textTransform:'uppercase', letterSpacing:'0.06em' }}>Location</p>
                      <div style={{ display:'flex', alignItems:'flex-start', gap:'0.5rem' }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop:'2px', flexShrink:0 }}>
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                        </svg>
                        <div>
                          {detail.addressType && (
                            <p style={{ margin:'0 0 2px', fontSize:'0.82rem', fontWeight:700, color:'#ED0007', textTransform:'uppercase', letterSpacing:'0.04em' }}>
                              {addressTypeLabel(detail.addressType)}
                            </p>
                          )}
                          <p style={{ margin:0, fontSize:'0.88rem', color:'#1a1a1a', fontWeight:600 }}>
                            {[detail.doorNo, detail.location].filter(Boolean).join(', ')}
                          </p>
                          {detail.landmark && <p style={{ margin:'2px 0 0', fontSize:'0.8rem', color:'#888' }}>Near {detail.landmark}</p>}
                        </div>
                      </div>
                    </div>
                  )}

                  {dateTimeStr && (
                    <div style={{ marginBottom:'1.25rem' }}>
                      <p style={{ margin:'0 0 0.3rem', fontSize:'0.78rem', fontWeight:700, color:'#aaa', textTransform:'uppercase', letterSpacing:'0.06em' }}>Date &amp; Time</p>
                      <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="4" width="18" height="18" rx="2"/>
                          <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                        </svg>
                        <p style={{ margin:0, fontSize:'0.92rem', fontWeight:600, color:'#1a1a1a' }}>{dateTimeStr}</p>
                      </div>
                    </div>
                  )}

                  <div style={{ height:'1px', background:'#f5f5f5', margin:'1.5rem 0' }} />
                  <p style={{ margin:0, fontSize:'0.74rem', color:'#bbb' }}>
                    Submitted on {new Date(detail.createdAt).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })}
                  </p>
                </div>

              </div>
            ) : null}
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}

export default function ServiceProviderDetailsPage() {
  return (
    <Suspense>
      <ServiceDetailInner />
    </Suspense>
  );
}