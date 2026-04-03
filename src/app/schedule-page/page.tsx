'use client';

import React, { useEffect, useState, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { updatePickTimeService, getTimeDataService } from '@/services/bookingService';
import type { PickTimeItem } from '@/services/models/bookingModel';

// ─── Calendar ─────────────────────────────────────────────────────────────────
const DAYS   = ['Mo','Tu','We','Th','Fr','Sa','Su'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function CalendarGrid({ year, month, selected, onSelect }: {
  year: number; month: number; selected: Date | null; onSelect: (d: Date) => void;
}) {
  const today = new Date(); today.setHours(0,0,0,0);
  const offset = (() => { const d = new Date(year,month,1).getDay(); return d===0?6:d-1; })();
  const total  = new Date(year,month+1,0).getDate();
  const cells: (number|null)[] = [...Array(offset).fill(null), ...Array.from({length:total},(_,i)=>i+1)];

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', marginBottom:'.4rem' }}>
        {DAYS.map(d => (
          <div key={d} style={{ textAlign:'center', fontSize:'.75rem', fontWeight:700, color:d==='Sa'||d==='Su'?'#ED0007':'#888', padding:'.3rem 0' }}>{d}</div>
        ))}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:'2px' }}>
        {cells.map((day,i) => {
          if (!day) return <div key={`e${i}`} />;
          const dt = new Date(year,month,day); dt.setHours(0,0,0,0);
          const isPast  = dt < today;
          const isSel   = selected ? selected.getFullYear()===year && selected.getMonth()===month && selected.getDate()===day : false;
          const isToday = dt.getTime()===today.getTime();
          return (
            <button key={day} onClick={() => !isPast && onSelect(dt)} disabled={isPast}
              style={{ border:'none', borderRadius:'50%', width:'clamp(30px,8vw,36px)',
height:'clamp(30px,8vw,36px)', margin:'0 auto', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'.85rem', fontWeight:isSel?700:isToday?600:400, cursor:isPast?'not-allowed':'pointer', background:isSel?'#ED0007':'none', color:isSel?'white':isPast?'#ccc':isToday?'#ED0007':'#1a1a1a', transition:'background .15s' }}
              onMouseEnter={e => { if (!isPast && !isSel) (e.currentTarget as HTMLButtonElement).style.background='#fff0f0'; }}
              onMouseLeave={e => { if (!isSel) (e.currentTarget as HTMLButtonElement).style.background='none'; }}>
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Success Modal ────────────────────────────────────────────────────────────
function SuccessModal({ onContinue }: { onContinue: () => void }) {
  return (
    <div style={{ position:'fixed', inset:0, zIndex:9998, background:'rgba(0,0,0,0.6)', backdropFilter:'blur(4px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'1.5rem' }}>
      <div style={{ background:'white', borderRadius:'24px', padding:'2.5rem 2rem 2rem', width:'100%', maxWidth:'380px', textAlign:'center', animation:'sc_mod .3s cubic-bezier(.22,1,.36,1)', marginTop:'36px' }}>
        <div style={{ width:'72px', height:'72px', background:'#ED0007', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', margin:'-60px auto 1.5rem', boxShadow:'0 4px 20px rgba(237,0,7,0.35)' }}>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <circle cx="12" cy="14" r="3"/>
          </svg>
        </div>
        <h3 style={{ margin:'0 0 .6rem', fontSize:'1.3rem', fontWeight:800, color:'#1a1a1a' }}>Request Submitted</h3>
        <p style={{ margin:'0 0 1.75rem', color:'#888', fontSize:'.88rem', lineHeight:1.6 }}>
          Your service request has been submitted successfully. We will notify you once a provider accepts it.
        </p>
        <button onClick={onContinue}
          style={{ width:'100%', padding:'.8rem', background:'#ED0007', color:'white', border:'none', borderRadius:'12px', fontSize:'.95rem', fontWeight:700, cursor:'pointer' }}>
          Continue
        </button>
      </div>
    </div>
  );
}

// ─── Waiting Screen ───────────────────────────────────────────────────────────
function WaitingScreen({ onHome }: { onHome: () => void }) {
  const [dots, setDots] = useState('');
  useEffect(() => {
    const t = setInterval(() => setDots(d => d.length >= 3 ? '' : d + '.'), 500);
    return () => clearInterval(t);
  }, []);

  const steps = [
    { label:'Request submitted',    done:true,  active:false },
    { label:'Waiting for provider', done:false, active:true  },
    { label:'Provider assigned',    done:false, active:false },
    { label:'Service in progress',  done:false, active:false },
  ];

  return (
    <div style={{ position:'fixed', inset:0, zIndex:9999, background:'white', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'2rem', animation:'sc_up .4s ease' }}>
      <div style={{ position:'relative', width:'110px', height:'110px', marginBottom:'2rem' }}>
        <div style={{ position:'absolute', inset:'-10px', border:'3px solid transparent', borderTopColor:'#ED0007', borderRadius:'50%', animation:'sc_orbit 1.4s linear infinite' }} />
        <div style={{ position:'absolute', inset:'-20px', border:'2px solid transparent', borderTopColor:'rgba(237,0,7,0.25)', borderRadius:'50%', animation:'sc_orbit 2.2s linear infinite reverse' }} />
        <div style={{ position:'absolute', inset:0, background:'#ED0007', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', animation:'sc_pulse 2s ease-in-out infinite' }}>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
        </div>
      </div>
      <h2 style={{ margin:'0 0 .6rem', fontSize:'1.5rem', fontWeight:800, color:'#1a1a1a', textAlign:'center' }}>Request Submitted!</h2>
      <p style={{ margin:'0 0 .4rem', color:'#888', fontSize:'.92rem', textAlign:'center', lineHeight:1.6, maxWidth:'280px' }}>
        Your service request has been sent. We&apos;re finding a provider for you.
      </p>
      <p style={{ margin:'0 0 2.5rem', color:'#ED0007', fontSize:'.95rem', fontWeight:700, letterSpacing:'.03em' }}>
        Finding a provider{dots}
      </p>
      <div style={{ width:'100%', maxWidth:'320px', display:'flex', flexDirection:'column', gap:'.65rem', marginBottom:'2.5rem' }}>
        {steps.map((step, i) => (
          <div key={i} style={{ display:'flex', alignItems:'center', gap:'.75rem' }}>
            <div style={{ width:'26px', height:'26px', borderRadius:'50%', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center',
              background: step.done?'#ED0007':step.active?'#fff5f5':'#f5f5f5',
              border: step.active?'2px solid #ED0007':'none' }}>
              {step.done ? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m20 6-11 11-5-5"/></svg>
              ) : step.active ? (
                <div style={{ width:'9px', height:'9px', background:'#ED0007', borderRadius:'50%', animation:'sc_pulse 1s ease-in-out infinite' }} />
              ) : (
                <div style={{ width:'7px', height:'7px', background:'#ddd', borderRadius:'50%' }} />
              )}
            </div>
            <span style={{ fontSize:'.85rem', fontWeight:step.done||step.active?600:400, color:step.done?'#1a1a1a':step.active?'#ED0007':'#bbb' }}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
      <button onClick={onHome}
        style={{ padding:'.8rem 2.25rem', background:'#ED0007', color:'white', border:'none', borderRadius:'12px', fontSize:'.92rem', fontWeight:700, cursor:'pointer' }}>
        Go to Home
      </button>
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const Sk = ({ w = '100%', h = '14px', r = '6px' }: { w?: string; h?: string; r?: string }) => (
  <div style={{ width: w, height: h, borderRadius: r, background: 'linear-gradient(90deg,#f0f0f0 25%,#e4e4e4 50%,#f0f0f0 75%)', backgroundSize: '200% 100%', animation: 'sc_sk 1.4s infinite' }} />
);

// ─── Inner ────────────────────────────────────────────────────────────────────
function ScheduleInner() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const requestId    = Number(searchParams.get('request_id') ?? '0');
  const categoryName = decodeURIComponent(searchParams.get('name') ?? 'Service');

  const today = new Date();
  const [viewYear,    setViewYear]    = useState(today.getFullYear());
  const [viewMonth,   setViewMonth]   = useState(today.getMonth());
  const [selDate,     setSelDate]     = useState<Date | null>(null);
  const [selSlotId,   setSelSlotId]   = useState<number | null>(null);
  const [submitting,  setSubmitting]  = useState(false);
  const [error,       setError]       = useState('');
  const [showSuccess, setShowSuccess] = useState(false);


  // ── API-driven time slots ──────────────────────────────────────────────────
  const [pickTimes,    setPickTimes]   = useState<PickTimeItem[]>([]);
  const [timesLoading, setTimesLoading] = useState(true);

 const [userId] = useState<string>(() =>
  typeof window !== 'undefined' ? (localStorage.getItem('user_id') ?? '') : ''
);

useEffect(() => {
  if (!userId) {
    setTimesLoading(false);
    return;
  }
  getTimeDataService(userId)
    .then(res => { if (res.isSuccess) setPickTimes(res.pickTimes); })
    .finally(() => setTimesLoading(false));
}, [userId]);
  const prevMonth = () => { if (viewMonth===0){setViewYear(y=>y-1);setViewMonth(11);}else setViewMonth(m=>m-1); };
  const nextMonth = () => { if (viewMonth===11){setViewYear(y=>y+1);setViewMonth(0);}else setViewMonth(m=>m+1); };

 const handleRequest = async () => {
  setError('');
  if (!selDate)   { setError('Please select a date.');      return; }
  if (!selSlotId) { setError('Please select a time slot.'); return; }

  const pad     = (n: number) => String(n).padStart(2,'0');
  const dateStr = `${selDate.getFullYear()}-${pad(selDate.getMonth()+1)}-${pad(selDate.getDate())} 00:00:00`;

  setSubmitting(true);
  const res = await updatePickTimeService({
    requestId  : requestId,
    pickTimeId : selSlotId,
    userId     : userId,    // ← add this
    date       : dateStr,
  });
  setSubmitting(false);
  if (res.isSuccess) setShowSuccess(true);
  else setError(res.message || 'Failed to update time. Please try again.');
};



  return (
    <>
      <style>{`
        @keyframes sc_up    { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes sc_mod   { from{opacity:0;transform:scale(0.88)} to{opacity:1;transform:scale(1)} }
        @keyframes sc_orbit { to{transform:rotate(360deg)} }
        @keyframes sc_pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.08)} }
        @keyframes sc_sp    { to{transform:rotate(360deg)} }
        @keyframes sc_sk    { to{background-position:-200% 0} }
        *, *::before, *::after { box-sizing:border-box; }

        .sc-time-slot {
          flex-shrink:0; padding:.45rem 1rem; border:1.5px solid #e5e5e5;
          border-radius:30px; background:white; font-size:.82rem; font-weight:600;
          color:#333; cursor:pointer; transition:all .18s; white-space:nowrap;
        }
        .sc-time-slot:hover { border-color:#ED0007; color:#ED0007; }
        .sc-time-slot.sel   { background:#1a1a1a; border-color:#1a1a1a; color:white; }
      `}</style>

      <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh', background:'#f5f5f5' }}>

        <Header />

        <main style={{ flex:1 }}>

          {/* ── Page header ── */}
          <div style={{ background:'white', borderBottom:'1px solid #f0f0f0', padding:'1rem clamp(.8rem,4vw,1.5rem) .85rem' }}>
            <div style={{ maxWidth:'1200px', margin:'0 auto' }}>
              <nav style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'.4rem', fontSize:'.78rem', color:'#999' }}>
                <span style={{ cursor:'pointer', color:'#ED0007', fontWeight:600 }} onClick={() => router.push('/')}>Home</span>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2.5"><path d="m9 18 6-6-6-6"/></svg>
                <span style={{ cursor:'pointer', color:'#ED0007', fontWeight:600 }} onClick={() => router.push('/category-list')}>Categories</span>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2.5"><path d="m9 18 6-6-6-6"/></svg>
                <span style={{ cursor:'pointer', color:'#ED0007', fontWeight:600, textTransform:'capitalize' }} onClick={() => router.back()}>{categoryName}</span>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2.5"><path d="m9 18 6-6-6-6"/></svg>
                <span style={{ color:'#555' }}>Date &amp; Time</span>
              </nav>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'.5rem' }}>
                <div>
                  <h1 style={{ margin:0, fontSize:'1.25rem', fontWeight:800, color:'#1a1a1a' }}>Choose Date &amp; Time</h1>
                  <p style={{ margin:'.1rem 0 0', fontSize:'.8rem', color:'#888' }}>Select your preferred date and time slot</p>
                </div>
                <button onClick={() => router.back()}
                  style={{ display:'flex', alignItems:'center', gap:'4px', padding:'.35rem .85rem', background:'#fff0f0', border:'1px solid #ffd6d6', borderRadius:'20px', color:'#ED0007', fontSize:'.78rem', fontWeight:600, cursor:'pointer', whiteSpace:'nowrap', flexShrink:0 }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5"/><path d="m12 5-7 7 7 7"/>
                  </svg>
                  Back
                </button>
              </div>
            </div>
          </div>

          {/* ── Content ── */}
          <div style={{ maxWidth:'1200px', margin:'0 auto',padding:'1.25rem clamp(.8rem,4vw,1.5rem) 4rem' }}>
            <div style={{ background:'white', borderRadius:'14px', padding:'1.25rem 1.5rem', boxShadow:'0 1px 4px rgba(0,0,0,0.06)', animation:'sc_up .3s ease' }}>

              {error && (
                <div style={{ background:'#fff5f5', border:'1px solid #fecaca', borderRadius:'7px', padding:'.4rem .8rem', marginBottom:'.85rem', color:'#ED0007', fontSize:'.82rem' }}>
                  {error}
                </div>
              )}

              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))', gap:'1.5rem 3rem', alignItems:'start' }}>

                {/* ── LEFT: Calendar ── */}
                <div style={{ maxWidth:'420px', width:'100%' }}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1rem' }}>
                    <h2 style={{ margin:0, fontSize:'1.25rem', fontWeight:800, color:'#1a1a1a' }}>
                      {MONTHS[viewMonth]}, {viewYear}
                    </h2>
                    <div style={{ display:'flex', gap:'.35rem' }}>
                      <button onClick={prevMonth}
                        style={{ width:'32px', height:'32px', border:'1.5px solid #e5e5e5', borderRadius:'50%', background:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M19 12H5"/><path d="m12 5-7 7 7 7"/>
                        </svg>
                      </button>
                      <button onClick={nextMonth}
                        style={{ width:'32px', height:'32px', border:'1.5px solid #e5e5e5', borderRadius:'50%', background:'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
                        </svg>
                      </button>
                    </div>
                  </div>

                  <CalendarGrid year={viewYear} month={viewMonth} selected={selDate} onSelect={setSelDate} />

                  {selDate && (
                    <div style={{ marginTop:'.7rem', padding:'.45rem .8rem', background:'#fff5f5', border:'1px solid #fecaca', borderRadius:'7px', fontSize:'.78rem', color:'#ED0007', fontWeight:600 }}>
                      {selDate.toLocaleDateString('en-GB', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
                    </div>
                  )}
                </div>

                {/* ── RIGHT: Time slots from API ── */}
                <div>
                  <p style={{ margin:'0 0 .7rem', fontSize:'.68rem', fontWeight:700, color:'#999', letterSpacing:'.08em', textTransform:'uppercase' }}>Pick Time</p>

                  {timesLoading ? (
                    <div style={{ display:'flex', flexWrap:'wrap',justifyContent:'flex-start', gap:'.5rem' }}>
                      {[1,2,3,4,5,6].map(i => (
                        <Sk key={i} w="90px" h="34px" r="30px" />
                      ))}
                    </div>
                  ) : pickTimes.length === 0 ? (
                    <p style={{ fontSize:'.85rem', color:'#bbb' }}>No time slots available.</p>
                  ) : (
                    <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'flex-start', gap:'.5rem' }}>
                      {pickTimes.map(slot => (
                        <button key={slot.id}
                          className={`sc-time-slot${selSlotId === slot.id ? ' sel' : ''}`}
                          onClick={() => setSelSlotId(slot.id)}>
                          {slot.time}
                        </button>
                      ))}
                    </div>
                  )}

                  {selSlotId && !timesLoading && (
                    <div style={{ marginTop:'1rem', padding:'.45rem .8rem', background:'#f5f5f5', borderRadius:'7px', fontSize:'.78rem', color:'#555', fontWeight:600 }}>
                      Selected: {pickTimes.find(s => s.id === selSlotId)?.time}
                    </div>
                  )}
                </div>

              </div>

              {/* ── Request button — inside card, same style as booking-page Next button ── */}
              <div style={{ marginTop:'1.5rem', paddingTop:'1.25rem', borderTop:'1px solid #f0f0f0', display:'flex', justifyContent:'center' }}>
                <button
                  onClick={handleRequest}
                  disabled={submitting || timesLoading}
                  style={{
                    width:'min(420px,100%)',
                    padding        : '.8rem',
                    background     : submitting || timesLoading ? '#f07070' : '#ED0007',
                    color          : 'white',
                    border         : 'none',
                    borderRadius   : '10px',
                    fontSize       : '1rem',
                    fontWeight     : 700,
                    cursor         : submitting || timesLoading ? 'not-allowed' : 'pointer',
                    transition     : 'background .2s',
                    letterSpacing  : '.02em',
                    display        : 'flex',
                    alignItems     : 'center',
                    justifyContent : 'center',
                    gap            : '.5rem',
                  }}>
                  {submitting ? (
                    <>
                      <span style={{ width:'15px', height:'15px', border:'2.5px solid rgba(255,255,255,.4)', borderTopColor:'white', borderRadius:'50%', animation:'sc_sp .7s linear infinite', display:'inline-block' }} />
                      Submitting...
                    </>
                  ) : 'Request'}
                </button>
              </div>

            </div>
          </div>
        </main>

        <Footer />
      </div>

{showSuccess && (
  <SuccessModal onContinue={() => { 
    setShowSuccess(false); 
    router.push(`/service-provider-details?request_id=${requestId}`); 
  }} />
)}
    </>
  );
}

export default function SchedulePage() {
  return (
    <>
      <style>{`
        @keyframes sk_sh  { to { background-position: -200% 0 } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px) } to { opacity:1; transform:translateY(0) } }
        *, *::before, *::after { box-sizing: border-box; }
      `}</style>
      <Suspense>
        <ScheduleInner />
      </Suspense>
    </>
  );
}