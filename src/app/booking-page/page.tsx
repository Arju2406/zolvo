'use client';

import React, { useState, useRef, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import {
  getCategoryDataService,
  getAddressListService,
  submitRequestService,
} from '@/services/bookingService';
import { categoryCheckService } from '@/services/homepageService';
import type { CategoryDataItem, BookingAddressItem } from '@/services/models/bookingModel';

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  *, *::before, *::after { box-sizing: border-box; }

  @keyframes bk_sk       { to { background-position: -200% 0; } }
  @keyframes bk_up       { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes bk_mod      { from{opacity:0;transform:scale(0.96)} to{opacity:1;transform:scale(1)} }
  @keyframes bk_sp       { to { transform: rotate(360deg); } }
  @keyframes bk_alert_in { from{opacity:0;transform:scale(0.88)} to{opacity:1;transform:scale(1)} }

  .bk-radio {
    appearance: none; -webkit-appearance: none;
    width: 18px; height: 18px; min-width: 18px;
    border: 2px solid #ccc; border-radius: 50%;
    cursor: pointer; transition: all .2s; background: #fff;
  }
  .bk-radio:checked { border-color: #ED0007; background: #ED0007; box-shadow: inset 0 0 0 3px #fff; }

  .bk-cb {
    appearance: none; -webkit-appearance: none;
    width: 18px; height: 18px; min-width: 18px;
    border: 2px solid #ccc; border-radius: 4px;
    cursor: pointer; transition: all .2s; background: #fff; position: relative;
  }
  .bk-cb:checked { border-color: #ED0007; background: #ED0007; }
  .bk-cb:checked::after {
    content: ''; position: absolute;
    top: 2px; left: 4px; width: 6px; height: 9px;
    border: 2px solid #fff; border-top: none; border-left: none;
    transform: rotate(45deg);
  }

  .bk-select {
    width: 100%; padding: .5rem 2.2rem .5rem .85rem;
    border: 1.5px solid #e8e8e8; border-radius: 8px;
    font-size: .88rem; color: #222; background: #fff;
    outline: none; appearance: none; cursor: pointer; height: 38px;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2.5' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 10px center;
    transition: border-color .2s;
  }
  .bk-select:focus { border-color: #ED0007; }

  .bk-textarea {
    width: 100%; padding: .55rem .85rem;
    border: 1.5px solid #e8e8e8; border-radius: 8px;
    font-size: .87rem; color: #222; background: #fff;
    outline: none; resize: none; min-height: 90px;
    transition: border-color .2s; font-family: inherit;
  }
  .bk-textarea:focus { border-color: #ED0007; }
  .bk-textarea::placeholder { color: #ccc; }

  .bk-img-thumb {
    position: relative; width: 72px; height: 72px;
    border-radius: 10px; overflow: hidden;
    border: 1.5px solid #ececec; flex-shrink: 0;
    box-shadow: 0 2px 6px rgba(0,0,0,0.08);
  }
  .bk-img-rm {
    position: absolute; top: 3px; right: 3px;
    width: 18px; height: 18px;
    background: rgba(0,0,0,0.65); border: none; border-radius: 50%;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    color: white; font-size: .7rem; padding: 0; line-height: 1;
    transition: background .15s;
  }
  .bk-img-rm:hover { background: rgba(237,0,7,0.85); }

  .bk-upload-btn {
    width: 100%; padding: .6rem;
    border: 1.5px dashed #ddd; border-radius: 10px;
    background: none; cursor: pointer;
    display: flex; align-items: center; justify-content: center; gap: .5rem;
    color: #ED0007; font-size: .82rem; font-weight: 600;
    transition: border-color .2s, background .2s;
  }
  .bk-upload-btn:hover { border-color: #ED0007; background: #fff8f8; }

  .bk-addr-card {
    border: 1.5px solid #ececec; border-radius: 10px;
    padding: .55rem .85rem; cursor: pointer;
    transition: all .15s; background: #fff;
  }
  .bk-addr-card:hover { border-color: #ED0007; background: #fff8f8; }
  .bk-addr-card.sel   { border-color: #ED0007; background: #fff5f5; }

  .bk-lbl {
    font-size: .68rem; font-weight: 700; color: #999;
    letter-spacing: .08em; text-transform: uppercase;
    margin-bottom: .4rem; display: block;
  }

  .bk-ok-btn {
    width: 100%; padding: .75rem;
    background: #ED0007; color: white;
    border: none; border-radius: 12px;
    font-size: .95rem; font-weight: 700;
    cursor: pointer; transition: background .2s;
  }
  .bk-ok-btn:hover { background: #c90006; }

  .bk-page-hdr       { background: white; border-bottom: 1px solid #f0f0f0; padding: 1rem 1.5rem .85rem; }
  .bk-page-hdr-inner { max-width: 1200px; margin: 0 auto; }
  .bk-hdr-row        { display: flex; align-items: center; justify-content: space-between; gap: .5rem; flex-wrap: wrap; }

  .bk-content { max-width: 1200px; margin: 0 auto; padding: 1.25rem 1.5rem 2rem; }
  .bk-card    { background: white; border-radius: 14px; padding: 1.25rem 1.5rem 1.5rem; box-shadow: 0 1px 4px rgba(0,0,0,0.06); animation: bk_up .3s ease; }

  .bk-form-grid { display: flex; flex-direction: column; gap: 1.1rem; }

  @media (min-width: 769px) {
    .bk-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem 3rem; align-items: start; }
    .bk-col-left  { display: flex; flex-direction: column; gap: 1.1rem; }
    .bk-col-right { display: flex; flex-direction: column; gap: 1.1rem; }
  }

  .bk-sk-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }

  .bk-next-wrap {
    margin-top: 1.5rem; padding-top: 1.25rem;
    border-top: 1px solid #f0f0f0;
    display: flex; justify-content: center;
  }
  .bk-next-btn {
    width: 50%; padding: .8rem;
    color: white; border: none; border-radius: 10px;
    font-size: 1rem; font-weight: 700;
    transition: background .2s; letter-spacing: .02em;
    display: flex; align-items: center; justify-content: center; gap: .5rem;
  }

  @media (max-width: 768px) {
    .bk-page-hdr  { padding: .85rem 1rem .8rem; }
    .bk-content   { padding: 1rem .75rem 1.5rem; }
    .bk-card      { padding: 1rem; }
    .bk-form-grid { display: flex; flex-direction: column; gap: 0; }
    .bk-col-left  { display: flex; flex-direction: column; gap: 1.1rem; margin-bottom: 1.1rem; }
    .bk-col-right { display: flex; flex-direction: column; gap: 1.1rem; }
    .bk-sk-grid   { grid-template-columns: 1fr; }
    .bk-next-btn  { width: 100%; }
    .bk-next-wrap { padding-top: 1rem; margin-top: 1rem; }
  }

  @media (max-width: 480px) {
    .bk-hdr-row h1 { font-size: 1rem !important; }
    .bk-page-hdr   { padding: .75rem .875rem .7rem; }
    .bk-content    { padding: .875rem .625rem 1.25rem; }
  }
`;

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const Sk = ({ w = '100%', h = '14px', r = '6px' }: { w?: string; h?: string; r?: string }) => (
  <div style={{ width: w, height: h, borderRadius: r, background: 'linear-gradient(90deg,#f0f0f0 25%,#e4e4e4 50%,#f0f0f0 75%)', backgroundSize: '200% 100%', animation: 'bk_sk 1.4s infinite' }} />
);

// ─── Category Unavailable Popup ───────────────────────────────────────────────
const CategoryUnavailablePopup = ({
  open,
  message,
  onClose,
}: {
  open: boolean;
  message: string;
  onClose: () => void;
}) => {
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 99999, background: 'rgba(0,0,0,0.52)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{ background: 'white', borderRadius: '22px', padding: '2.5rem 2.25rem 2rem', width: '100%', maxWidth: '400px', boxShadow: '0 28px 64px rgba(0,0,0,0.2)', textAlign: 'center', position: 'relative', animation: 'bk_alert_in .25s cubic-bezier(.22,1,.36,1)' }}
      >
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: '1rem', right: '1rem', background: '#f5f5f5', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555', fontSize: '1.1rem', fontWeight: 700 }}
        >×</button>

        <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'linear-gradient(135deg,#fff8e1,#ffe082)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>

        <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.3rem', fontWeight: 800, color: '#1a1a1a' }}>
          Category Unavailable
        </h2>
        <p style={{ margin: '0 0 1.75rem', color: '#777', fontSize: '0.93rem', lineHeight: 1.6 }}>
          {message || 'This category is not available at the moment. Please go back and choose another.'}
        </p>

        <button
          className="bk-ok-btn"
          onClick={onClose}
          onMouseEnter={e => { e.currentTarget.style.background = '#c90006'; }}
          onMouseLeave={e => { e.currentTarget.style.background = '#ED0007'; }}
        >
          OK
        </button>
      </div>
    </div>
  );
};

// ─── Inner ────────────────────────────────────────────────────────────────────
function BookingInner() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const categoryId   = searchParams.get('category') ?? '';
  const categoryName = decodeURIComponent(searchParams.get('name') ?? 'Service');

  const [catLoading,    setCatLoading]   = useState(true);
  const [addrLoading,   setAddrLoading]  = useState(true);
  const [catData,       setCatData]      = useState<CategoryDataItem | null>(null);
  const [addresses,     setAddresses]    = useState<BookingAddressItem[]>([]);
  const [submitting,    setSubmitting]   = useState(false);
  const [pageError,     setPageError]    = useState('');
  const [formError,     setFormError]    = useState('');

  const [unavailableMsg,  setUnavailableMsg]  = useState('');
  const [showUnavailable, setShowUnavailable] = useState(false);

  const [selectedWork,   setSelectedWork]   = useState<number | null>(null);
  const [selectedFloor,  setSelectedFloor]  = useState<number | ''>('');
  const [selectedProps,  setSelectedProps]  = useState<number[]>([]);
  const [selectedAddrId, setSelectedAddrId] = useState<number | null>(null);
  const [notes,          setNotes]          = useState('');
  const [images,         setImages]         = useState<File[]>([]);
  const [showAddrModal,  setShowAddrModal]  = useState(false);
  const [sizeAlert,      setSizeAlert]      = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [userId] = useState<string>(() =>
    typeof window !== 'undefined' ? (localStorage.getItem('user_id') ?? '') : ''
  );

  useEffect(() => {
    if (!categoryId) { setCatLoading(false); return; }
    getCategoryDataService(userId, categoryId)
      .then(res => {
        if (res.isSuccess) setCatData(res.data);
        else setPageError(res.message || 'Failed to load category data.');
      })
      .finally(() => setCatLoading(false));
  }, [categoryId, userId]);

  useEffect(() => {
    getAddressListService(userId)
      .then(res => {
        if (res.isSuccess) {
          setAddresses(res.addresses);
          const def = res.addresses.find(a => a.isDefault);
          setSelectedAddrId(def?.id ?? res.addresses[0]?.id ?? null);
        }
      })
      .finally(() => setAddrLoading(false));
  }, [userId]);

  const toggleProp = (id: number) =>
    setSelectedProps(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const showSizeAlert = (names: string) => {
    setSizeAlert(names);
    setTimeout(() => setSizeAlert(null), 4000);
  };

  const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files ?? []);
    const oversized = newFiles.filter(f => f.size > 2 * 1024 * 1024);
    if (oversized.length > 0) {
      showSizeAlert(oversized.map(f => f.name).join(', '));
      e.target.value = '';
      return;
    }
    setImages(prev => [...prev, ...newFiles].slice(0, 5));
    e.target.value = '';
  };

  const selectedAddr = addresses.find(a => a.id === selectedAddrId);
  const loading      = catLoading || addrLoading;

  const handleUnavailableClose = () => {
    setShowUnavailable(false);
    setUnavailableMsg('');
    router.back();
  };

  const handleNext = async () => {
    setFormError('');

    if (!selectedWork && catData && catData.typeOfWork.length > 0) {
      setFormError('Please select a type of work.'); return;
    }
    if (!selectedAddrId || !selectedAddr) {
      setFormError('Please select a location.'); return;
    }

    setSubmitting(true);

    // ── Category availability check ──────────────────────────────────────────
    const checkRes = await categoryCheckService({
      user_id          : userId,
      category_id      : Number(categoryId),
      type_of_works_id : selectedWork       ?? 0,
      property_type_id : selectedProps[0]   ?? 0,
      floor_sizing_id  : selectedFloor ? Number(selectedFloor) : 0,
    });

    if (!checkRes.isAvailable) {
      setUnavailableMsg(checkRes.message || 'This category is not available at the moment.');
      setShowUnavailable(true);
      setSubmitting(false);
      return;
    }

    // ── Submit — pass location/latitude/longitude from the selected address ──
    const res = await submitRequestService({
      categoryId,
      userId,
      location       : selectedAddr.location,
      latitude       : selectedAddr.latitude,
      longitude      : selectedAddr.longitude,
      typeOfWorksId  : selectedWork ? String(selectedWork) : '',
      propertyTypeId : selectedProps.length > 0 ? String(selectedProps[0]) : '',
      floorSizingId  : selectedFloor ? String(selectedFloor) : '',
      notes,
      referenceImages: images,
    });

    setSubmitting(false);

    if (res.isSuccess) {
      router.push(`/schedule-page?request_id=${res.requestId}&category=${categoryId}&name=${encodeURIComponent(categoryName)}`);
    } else {
      setFormError(res.message || 'Submission failed. Please try again.');
    }
  };

  return (
    <>
      <style>{CSS}</style>

      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f5f5f5' }}>
        <Header />

        <main style={{ flex: 1 }}>

          {/* ── Page header ── */}
          <div className="bk-page-hdr">
            <div className="bk-page-hdr-inner">
              <nav style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '.4rem', fontSize: '.78rem', color: '#999', flexWrap: 'wrap' }}>
                <span style={{ cursor: 'pointer', color: '#ED0007', fontWeight: 600 }} onClick={() => router.push('/')}>Home</span>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2.5"><path d="m9 18 6-6-6-6"/></svg>
                <span style={{ cursor: 'pointer', color: '#ED0007', fontWeight: 600 }} onClick={() => router.push('/category-list')}>Categories</span>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2.5"><path d="m9 18 6-6-6-6"/></svg>
                <span style={{ color: '#555', textTransform: 'capitalize' }}>{categoryName}</span>
              </nav>

              <div className="bk-hdr-row">
                <div>
                  <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#1a1a1a', textTransform: 'capitalize' }}>{categoryName}</h1>
                  <p style={{ margin: '.1rem 0 0', fontSize: '.8rem', color: '#888' }}>Fill in the details below to book your service</p>
                </div>
                <button onClick={() => router.back()}
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '.35rem .85rem', background: '#fff0f0', border: '1px solid #ffd6d6', borderRadius: '20px', color: '#ED0007', fontSize: '.78rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5"/><path d="m12 5-7 7 7 7"/>
                  </svg>
                  Back
                </button>
              </div>
            </div>
          </div>

          {/* ── Content ── */}
          <div className="bk-content">

            {pageError && (
              <div style={{ background: '#fff5f5', border: '1px solid #fecaca', borderRadius: '8px', padding: '.6rem .9rem', marginBottom: '.85rem', color: '#ED0007', fontSize: '.84rem' }}>
                {pageError}
              </div>
            )}

            <div className="bk-card">

              {formError && (
                <div style={{ background: '#fff5f5', border: '1px solid #fecaca', borderRadius: '7px', padding: '.4rem .8rem', marginBottom: '.85rem', color: '#ED0007', fontSize: '.82rem' }}>
                  {formError}
                </div>
              )}

              {/* Skeleton */}
              {loading ? (
                <div className="bk-sk-grid">
                  {[1,2,3,4].map(i => (
                    <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <Sk w="80px" h="9px" r="3px" />
                      <Sk h="16px" /><Sk h="16px" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bk-form-grid">

                  {/* ── LEFT COLUMN ── */}
                  <div className="bk-col-left">

                    {/* TYPE OF WORK */}
                    {catData && catData.typeOfWork.length > 0 && (
                      <div>
                        <span className="bk-lbl">Type of Work</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '.45rem' }}>
                          {catData.typeOfWork.map(t => (
                            <label key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '.6rem', cursor: 'pointer' }}>
                              <input type="radio" className="bk-radio" name="type_of_work"
                                checked={selectedWork === t.id} onChange={() => setSelectedWork(t.id)} />
                              <span style={{ fontSize: '.9rem', color: '#222', fontWeight: 500 }}>{t.name || `Option ${t.id}`}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* FLOOR SIZE */}
                    {catData && catData.floorSizing.length > 0 && (
                      <div>
                        <span className="bk-lbl">Floor Size</span>
                        <select className="bk-select" value={selectedFloor}
                          onChange={e => setSelectedFloor(Number(e.target.value))}>
                          <option value="">Select floor size</option>
                          {catData.floorSizing.map(f => (
                            <option key={f.id} value={f.id}>{f.name}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* PROPERTY TYPES */}
                    {catData && catData.propertyTypes.length > 0 && (
                      <div>
                        <span className="bk-lbl">Property Type</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '.45rem' }}>
                          {catData.propertyTypes.map(p => (
                            <label key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '.6rem', cursor: 'pointer' }}>
                              <input type="checkbox" className="bk-cb"
                                checked={selectedProps.includes(p.id)} onChange={() => toggleProp(p.id)} />
                              <span style={{ fontSize: '.9rem', color: '#222', fontWeight: 500 }}>{p.name}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* LOCATION */}
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.4rem', marginBottom: '.4rem' }}>
                        <span className="bk-lbl" style={{ margin: 0 }}>Location</span>
                        <button onClick={() => setShowAddrModal(true)}
                          style={{ padding: '1px 8px', background: 'none', border: '1.5px solid #ED0007', borderRadius: '20px', color: '#ED0007', fontSize: '.6rem', fontWeight: 700, cursor: 'pointer', letterSpacing: '.05em' }}>
                          EDIT
                        </button>
                      </div>
                      {addrLoading ? <Sk h="42px" r="8px" /> : selectedAddr ? (
                        <div onClick={() => setShowAddrModal(true)}
                          style={{ border: '1.5px solid #e8e8e8', borderRadius: '10px', padding: '.55rem .85rem', display: 'flex', alignItems: 'center', gap: '.6rem', background: '#fafafa', cursor: 'pointer' }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                          </svg>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ margin: 0, fontSize: '.85rem', color: '#222', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selectedAddr.location}</p>
                            {selectedAddr.doorNo && <p style={{ margin: '1px 0 0', fontSize: '.7rem', color: '#888' }}>Door: {selectedAddr.doorNo}</p>}
                          </div>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                            <path d="m9 18 6-6-6-6"/>
                          </svg>
                        </div>
                      ) : (
                        <button onClick={() => setShowAddrModal(true)}
                          style={{ width: '100%', padding: '.55rem .85rem', border: '1.5px dashed #ddd', borderRadius: '10px', background: 'none', cursor: 'pointer', color: '#bbb', fontSize: '.85rem' }}>
                          Select a location
                        </button>
                      )}
                    </div>
                  </div>

                  {/* ── RIGHT COLUMN ── */}
                  <div className="bk-col-right">

                    {/* NOTES */}
                    <div>
                      <span className="bk-lbl">Notes</span>
                      <textarea className="bk-textarea" placeholder="Type here..."
                        value={notes} onChange={e => setNotes(e.target.value)} />
                    </div>

                    {/* UPLOAD REFERENCE IMAGES */}
                    <div>
                      <span className="bk-lbl">
                        Upload Reference Images{' '}
                        <span style={{ fontWeight: 400, color: '#bbb', textTransform: 'none', letterSpacing: 0 }}>(Optional)</span>
                      </span>

                      {images.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem', marginBottom: '.6rem' }}>
                          {images.map((img, i) => {
                            const url = URL.createObjectURL(img);
                            return (
                              <div key={i} className="bk-img-thumb">
                                <img src={url} alt={`ref-${i}`}
                                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                  onLoad={() => URL.revokeObjectURL(url)} />
                                <button className="bk-img-rm" onClick={() => setImages(prev => prev.filter((_,idx) => idx !== i))}>
                                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
                                </button>
                                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.52)', color: 'white', fontSize: '.48rem', padding: '2px 4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {img.name}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {images.length < 5 && (
                        <button className="bk-upload-btn" onClick={() => fileRef.current?.click()}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
                            <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
                          </svg>
                          {images.length === 0 ? 'Upload Images' : `Add More (${images.length}/5)`}
                        </button>
                      )}

                      {images.length > 0 && (
                        <p style={{ margin: '.4rem 0 0', fontSize: '.72rem', color: '#999' }}>
                          {images.length} of 5 image{images.length > 1 ? 's' : ''} selected
                        </p>
                      )}

                      <input ref={fileRef} type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={handleImageAdd} />
                    </div>
                  </div>
                </div>
              )}

              {/* ── Next button ── */}
              <div className="bk-next-wrap">
                <button
                  className="bk-next-btn"
                  onClick={handleNext}
                  disabled={submitting || loading}
                  style={{ background: submitting || loading ? '#f07070' : '#ED0007', cursor: submitting || loading ? 'not-allowed' : 'pointer' }}>
                  {submitting ? (
                    <>
                      <span style={{ width: '15px', height: '15px', border: '2.5px solid rgba(255,255,255,.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'bk_sp .7s linear infinite', display: 'inline-block' }} />
                      Submitting...
                    </>
                  ) : 'Next'}
                </button>
              </div>

            </div>
          </div>
        </main>

        <Footer />
      </div>

      {/* ── Address modal ── */}
      {showAddrModal && (
        <div onClick={() => setShowAddrModal(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: 'white', borderRadius: '20px 20px 0 0', padding: '1rem .85rem 2rem', width: '100%', maxWidth: '640px', animation: 'bk_mod .25s ease', maxHeight: '70vh', overflowY: 'auto' }}>
            <div style={{ width: '32px', height: '3px', background: '#ddd', borderRadius: '2px', margin: '0 auto .7rem' }} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '.75rem' }}>
              <h3 style={{ margin: 0, fontSize: '.92rem', fontWeight: 700, color: '#111' }}>Select Address</h3>
              <button onClick={() => setShowAddrModal(false)}
                style={{ background: '#f5f5f5', border: 'none', borderRadius: '50%', width: '26px', height: '26px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
            {addresses.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#bbb', fontSize: '.85rem', padding: '.75rem 0' }}>No saved addresses found.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '.4rem' }}>
                {addresses.map(addr => (
                  <div key={addr.id} className={`bk-addr-card${selectedAddrId === addr.id ? ' sel' : ''}`}
                    onClick={() => { setSelectedAddrId(addr.id); setShowAddrModal(false); }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.55rem' }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                        stroke={selectedAddrId === addr.id ? '#ED0007' : '#aaa'}
                        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                      </svg>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: '.83rem', fontWeight: 600, color: '#222', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{addr.location}</p>
                        {addr.doorNo      && <p style={{ margin: '1px 0 0', fontSize: '.7rem',  color: '#999' }}>Door: {addr.doorNo}</p>}
                        {addr.addressType && <p style={{ margin: '1px 0 0', fontSize: '.67rem', color: '#bbb' }}>{addr.addressType}</p>}
                      </div>
                      {addr.isDefault && (
                        <span style={{ fontSize: '.6rem', fontWeight: 700, background: '#fff0f0', color: '#ED0007', border: '1px solid #fecaca', borderRadius: '4px', padding: '1px 5px', flexShrink: 0 }}>DEFAULT</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button onClick={() => router.push('/select-location')}
              style={{ marginTop: '.85rem', width: '100%', padding: '.6rem', border: '1.5px dashed #e0e0e0', borderRadius: '10px', background: 'none', cursor: 'pointer', color: '#ED0007', fontSize: '.85rem', fontWeight: 600 }}>
              + Add New Address
            </button>
          </div>
        </div>
      )}

      {/* ── Size Alert Modal ── */}
      {sizeAlert && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 99999, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
          <div style={{ background: 'white', borderRadius: '20px', padding: '2rem 1.75rem 1.5rem', width: '100%', maxWidth: '360px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.2)', animation: 'bk_alert_in .25s cubic-bezier(.22,1,.36,1)' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg,#fff0f0,#ffd6d6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </div>
            <h3 style={{ margin: '0 0 .4rem', fontSize: '1.15rem', fontWeight: 800, color: '#1a1a1a' }}>File Too Large</h3>
            <p style={{ margin: '0 0 .5rem', color: '#666', fontSize: '.88rem', lineHeight: 1.6 }}>
              The following file{sizeAlert.includes(',') ? 's exceed' : ' exceeds'} the <strong>2MB</strong> size limit:
            </p>
            <p style={{ margin: '0 0 1.5rem', color: '#ED0007', fontSize: '.8rem', fontWeight: 600, background: '#fff5f5', border: '1px solid #fecaca', borderRadius: '8px', padding: '.4rem .75rem', wordBreak: 'break-all' }}>
              {sizeAlert}
            </p>
            <button className="bk-ok-btn" onClick={() => setSizeAlert(null)}>OK, Got it</button>
          </div>
        </div>
      )}

      {/* ── Category Unavailable Modal ── */}
      <CategoryUnavailablePopup
        open={showUnavailable}
        message={unavailableMsg}
        onClose={handleUnavailableClose}
      />
    </>
  );
}

export default function BookingPage() {
  return (
    <Suspense>
      <BookingInner />
    </Suspense>
  );
}