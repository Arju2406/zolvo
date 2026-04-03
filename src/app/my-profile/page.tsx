'use client';

import React, { useEffect, useState, useRef, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

// ─── Constants ────────────────────────────────────────────────────────────────
const BASE_URL     = 'http://18.188.82.54/zolvo/api';
const IMG_BASE_URL = 'http://18.188.82.54/quickworker/api';
const getToken     = () => typeof window !== 'undefined' ? (localStorage.getItem('auth_token') ?? '') : '';
const getUserId    = () => typeof window !== 'undefined' ? (localStorage.getItem('user_id') ?? '') : '';

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const Sk = ({ w = '100%', h = '14px', r = '6px' }: { w?: string; h?: string; r?: string }) => (
  <div style={{ width: w, height: h, borderRadius: r, background: 'linear-gradient(90deg,#f0f0f0 25%,#e4e4e4 50%,#f0f0f0 75%)', backgroundSize: '200% 100%', animation: 'mp_sk 1.4s infinite' }} />
);

// ─── Toast ────────────────────────────────────────────────────────────────────
const Toast = ({ msg, type, onClose }: { msg: string; type: 'success' | 'error'; onClose: () => void }) => (
  <div style={{ position: 'fixed', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', zIndex: 9999, background: type === 'success' ? '#16a34a' : '#ED0007', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '10px', fontSize: '0.88rem', fontWeight: 600, boxShadow: '0 4px 16px rgba(0,0,0,0.18)', display: 'flex', alignItems: 'center', gap: '0.65rem', animation: 'mp_toast .25s ease', whiteSpace: 'nowrap' }}>
    {type === 'success'
      ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m20 6-11 11-5-5"/></svg>
      : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
    }
    {msg}
    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: 0, marginLeft: '0.25rem', opacity: 0.8 }}>✕</button>
  </div>
);

// ─── Input Field ──────────────────────────────────────────────────────────────
const Field = ({
  label, value, onChange, placeholder, type = 'text', readOnly = false, suffix, onClick,
}: {
  label      : string;
  value      : string;
  onChange  ?: (v: string) => void;
  placeholder: string;
  type      ?: string;
  readOnly  ?: boolean;
  suffix    ?: React.ReactNode;
  onClick   ?: () => void;
}) => {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1a1a1a', marginBottom: '0.45rem' }}>
        {label}
      </label>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <input
          type={type}
          value={value}
          readOnly={readOnly}
          placeholder={placeholder}
          onChange={e => onChange?.(e.target.value)}
          onClick={onClick}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            width       : '100%',
            padding     : suffix ? '0.75rem 2.5rem 0.75rem 1rem' : '0.75rem 1rem',
            border      : `1.5px solid ${focused && !readOnly ? '#ED0007' : '#e8e8e8'}`,
            borderRadius: '10px',
            fontSize    : '0.9rem',
            color       : readOnly ? '#888' : '#1a1a1a',
            background  : readOnly ? '#fafafa' : 'white',
            outline     : 'none',
            transition  : 'border-color 0.2s',
            boxSizing   : 'border-box',
            cursor      : onClick ? 'pointer' : undefined,
          }}
        />
        {suffix && (
          <span style={{ position: 'absolute', right: '0.85rem', color: '#aaa', display: 'flex', alignItems: 'center', pointerEvents: 'none' }}>
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
function MyProfileInner() {
  const router  = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [userId]       = useState<string>(() => getUserId());
  const [loading,       setLoading]       = useState(true);
  const [saving,        setSaving]        = useState(false);
  const [imgUploading,  setImgUploading]  = useState(false);
  const [imgDeleting,   setImgDeleting]   = useState(false);
  const [showImgMenu,   setShowImgMenu]   = useState(false);
  const [toast,         setToast]         = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const [name,       setName]       = useState('');
  const [email,      setEmail]      = useState('');
  const [mobile,     setMobile]     = useState('');
  const [location,   setLocation]   = useState('');
  const [imgUrl,     setImgUrl]     = useState<string | null>(null);   // actual URL from API
  const [imgPreview, setImgPreview] = useState<string | null>(null);   // local preview before upload

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Pre-fill from localStorage + fetch fresh from API ────────────────────
  useEffect(() => {
    // Instant fill from localStorage
    try {
      const stored = JSON.parse(localStorage.getItem('user') ?? '{}');
      if (stored.fullName)  setName(stored.fullName);
      if (stored.email)     setEmail(stored.email);
      if (stored.mobile)    setMobile(stored.mobile);
      if (stored.userImage) setImgUrl(stored.userImage);
      const loc = stored.location || stored.defaultAddress?.location || '';
      if (loc) setLocation(loc);
    } catch {}

    if (!userId) { setLoading(false); return; }

    // Fresh from API
    // Response shape: { status, message, data: { id, full_name, email, mobile, user_image, address: {...} } }
    fetch(`${BASE_URL}/user-info`, {
      method : 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': getToken() },
      body   : JSON.stringify({ user_id: userId }),
    })
      .then(r => r.json())
      .then(json => {
        if (json.status === 1) {
          // ── data is FLAT (not nested under data.user) ──
          const d = (json.data ?? {}) as Record<string, unknown>;
          const a = (d.address  ?? {}) as Record<string, unknown>;

          const freshName  = (d.full_name  as string) || '';
          const freshEmail = (d.email      as string) || '';
          const freshMob   = (d.mobile     as string) || '';
          // user_image can be a full URL string or null
          const freshImg   = (d.user_image as string | null) || null;
          const freshLoc   = (a.location   as string) || '';

          if (freshName)  setName(freshName);
          if (freshEmail) setEmail(freshEmail);
          if (freshMob)   setMobile(freshMob);
          // set imgUrl regardless — null clears it, URL sets it
          setImgUrl(freshImg);
          if (freshLoc)   setLocation(freshLoc);

          // Sync back to localStorage
          const existing = JSON.parse(localStorage.getItem('user') ?? '{}');
          localStorage.setItem('user', JSON.stringify({
            ...existing,
            fullName : freshName  || existing.fullName,
            email    : freshEmail || existing.email,
            mobile   : freshMob   || existing.mobile,
            userImage: freshImg   ?? existing.userImage,
            location : freshLoc   || existing.location,
          }));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [userId]);

  // ── Image upload ─────────────────────────────────────────────────────────
  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Local preview
    const reader = new FileReader();
    reader.onload = ev => setImgPreview(ev.target?.result as string);
    reader.readAsDataURL(file);

    setImgUploading(true);
    setShowImgMenu(false);
    try {
      const fd = new FormData();
      fd.append('user_image', file);
      fd.append('user_id',    userId);
      const res  = await fetch(`${IMG_BASE_URL}/user/image/update`, { method: 'POST', body: fd });
      const json = await res.json();
      if (json.status === 1) {
        setImgUrl(json.image_url ?? json.user_image ?? null);
        setImgPreview(null);
        showToast('Profile photo updated!', 'success');
      } else {
        setImgPreview(null);
        showToast(json.message || 'Upload failed.', 'error');
      }
    } catch {
      setImgPreview(null);
      showToast('Upload failed. Try again.', 'error');
    } finally {
      setImgUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  // ── Image delete ─────────────────────────────────────────────────────────
  const handleImageDelete = async () => {
    setImgDeleting(true);
    setShowImgMenu(false);
    try {
      const fd = new FormData();
      fd.append('user_id', userId);
      const res  = await fetch(`${IMG_BASE_URL}/user/image/delete`, { method: 'POST', body: fd });
      const json = await res.json();
      if (json.status === 1) {
        setImgUrl(null);
        setImgPreview(null);
        showToast('Profile photo removed.', 'success');
      } else {
        showToast(json.message || 'Delete failed.', 'error');
      }
    } catch {
      showToast('Delete failed. Try again.', 'error');
    } finally {
      setImgDeleting(false);
    }
  };

  // ── Save profile ─────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!name.trim()) { showToast('Name is required.', 'error'); return; }
    setSaving(true);
    try {
      const res  = await fetch(`${BASE_URL}/update-profile`, {
        method : 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': getToken() },
        body   : JSON.stringify({
          user_id     : userId,
          name        : name.trim(),
          email       : email.trim(),
          mobile      : mobile.trim(),
          country_code: '+91',
          accept_term : 1,
          latitude    : '',
          longitude   : '',
          zip_code    : '',
          address_type: '',
          location    : location.trim(),
          landmark    : '',
        }),
      });
      const json = await res.json();
      if (json.status === 1) {
        const existing = JSON.parse(localStorage.getItem('user') ?? '{}');
        localStorage.setItem('user', JSON.stringify({
          ...existing,
          fullName: name.trim(),
          email   : email.trim(),
          mobile  : mobile.trim(),
          location: location.trim(),
        }));
        showToast('Profile updated successfully!', 'success');
      } else {
        showToast(json.message || 'Update failed.', 'error');
      }
    } catch {
      showToast('Network error. Try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // ── Derived display values ────────────────────────────────────────────────
  // displayImg: show preview while uploading, otherwise the saved URL
  const displayImg = imgPreview ?? imgUrl;

  // hasUploadedImage: true only when API returned a real URL (not null/empty)
  // Default image — treat as no custom upload (hide Remove Photo, show Upload Photo)
const DEFAULT_IMG = 'http://18.188.82.54/zolvo/public/img/image658.png';
const hasUploadedImage = !!imgUrl && imgUrl.trim() !== '' && imgUrl !== DEFAULT_IMG;

  return (
    <>
      <style>{`
        @keyframes mp_sk    { to { background-position: -200% 0 } }
        @keyframes mp_up    { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes mp_toast { from{opacity:0;transform:translateX(-50%) translateY(10px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
        @keyframes mp_spin  { to { transform: rotate(360deg) } }
        *, *::before, *::after { box-sizing: border-box; }
        .mp-submit:hover:not(:disabled) { background: #c80006 !important; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(237,0,7,0.3) !important; }
        .mp-submit:disabled { opacity: 0.7; cursor: not-allowed; }
        .mp-img-menu-item:hover { background: #f5f5f5; }
        .mp-img-menu-item.danger:hover { background: #fff5f5; color: #ED0007 !important; }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f5f5f5' }}>
        <Header />

        <main style={{ flex: 1, padding: '2rem 1.5rem', animation: 'mp_up .3s ease' }}>
          <div style={{ maxWidth: '860px', margin: '0 auto' }}>

            <h1 style={{ margin: '0 0 1.75rem', fontSize: '1.4rem', fontWeight: 800, color: '#1a1a1a' }}>
              My Profile
            </h1>

            <div style={{ background: 'white', borderRadius: '16px', padding: '2rem 2.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>

              {loading ? (
                <div>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1.5rem', marginBottom: '2.25rem' }}>
                    <Sk w="90px" h="90px" r="50%" />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <Sk w="40%" h="14px" /><Sk w="60%" h="12px" />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                    {[1,2,3,4].map(i => (
                      <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <Sk w="35%" h="11px" /><Sk h="44px" r="10px" />
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: '2rem' }}><Sk h="52px" r="10px" /></div>
                </div>
              ) : (
                <>
                  {/* ── Profile photo ── */}
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1.25rem', marginBottom: '2.25rem' }}>
                    <div style={{ position: 'relative', flexShrink: 0 }}>

                      {/* Avatar circle */}
                      <div style={{ width: '90px', height: '90px', borderRadius: '50%', overflow: 'hidden', border: '3px solid #f0f0f0', background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {imgUploading ? (
                          <div style={{ width: '28px', height: '28px', border: '3px solid #f0f0f0', borderTopColor: '#ED0007', borderRadius: '50%', animation: 'mp_spin .7s linear infinite' }} />
                        ) : displayImg ? (
                          <img src={displayImg} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={() => setImgUrl(null)} />
                        ) : (
                          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                          </svg>
                        )}
                      </div>

                      {/* Camera button */}
                      <button
                        onClick={() => setShowImgMenu(v => !v)}
                        style={{ position: 'absolute', bottom: 0, right: 0, width: '28px', height: '28px', borderRadius: '50%', background: '#ED0007', border: '2px solid white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                          <circle cx="12" cy="13" r="4"/>
                        </svg>
                      </button>

                      {/* Image action menu */}
                      {showImgMenu && (
                        <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: '8px', background: 'white', borderRadius: '10px', boxShadow: '0 6px 24px rgba(0,0,0,0.12)', border: '1px solid #f0f0f0', overflow: 'hidden', zIndex: 100, minWidth: '160px' }}>

                          {/*
                            ── IMAGE MENU LOGIC ──────────────────────────────
                            user_image = null  → show "Upload Photo" only
                            user_image = URL   → show "Change Photo" + "Remove Photo"
                          */}
                          <button
                            className="mp-img-menu-item"
                            onClick={() => { setShowImgMenu(false); fileRef.current?.click(); }}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '0.65rem 1rem', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500, color: '#222', textAlign: 'left' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                              <circle cx="12" cy="13" r="4"/>
                            </svg>
                            {/* Upload Photo when no image, Change Photo when image exists */}
                            {hasUploadedImage ? 'Change Photo' : 'Upload Photo'}
                          </button>

                          {/* Remove Photo — only when a real uploaded image exists */}
                          {hasUploadedImage && (
                            <>
                              <div style={{ height: '1px', background: '#f0f0f0' }} />
                              <button
                                className="mp-img-menu-item danger"
                                onClick={handleImageDelete}
                                disabled={imgDeleting}
                                style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '0.65rem 1rem', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500, color: '#ED0007', textAlign: 'left' }}>
                                {imgDeleting ? (
                                  <span style={{ width: '14px', height: '14px', border: '2px solid #fca5a5', borderTopColor: '#ED0007', borderRadius: '50%', display: 'inline-block', animation: 'mp_spin .7s linear infinite' }} />
                                ) : (
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="3 6 5 6 21 6"/>
                                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                                    <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
                                  </svg>
                                )}
                                Remove Photo
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Name + email display beside avatar */}
                    <div>
                      <p style={{ margin: '0 0 0.2rem', fontSize: '1rem', fontWeight: 700, color: '#1a1a1a' }}>{name || 'Your Name'}</p>
                      <p style={{ margin: 0, fontSize: '0.82rem', color: '#aaa' }}>{email || 'your@email.com'}</p>
                    </div>
                  </div>

                  {/* Hidden file input */}
                  <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageSelect} />

                  {/* ── Form grid ── */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem 1.5rem' }}>

                    <Field
                      label="Name"
                      value={name}
                      onChange={setName}
                      placeholder="Enter Name"
                    />

                    <Field
                      label="Email Address"
                      value={email}
                      readOnly
                      placeholder="Enter Email Address"
                      type="email"
                    />

                    <Field
                      label="Mobile Number"
                      value={mobile}
                      onChange={setMobile}
                      placeholder="Enter Mobile Number"
                      type="tel"
                    />

                    {/* Location — read-only, clicking goes to select-location */}
                    <Field
                      label="Location"
                      value={location}
                      readOnly
                      placeholder="Tap to select location"
                      onClick={() => router.push('/select-location')}
                      suffix={
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                          <circle cx="12" cy="10" r="3"/>
                        </svg>
                      }
                    />

                  </div>

                  {/* ── Submit ── */}
                  <div style={{ marginTop: '2rem' }}>
                    <button
                      className="mp-submit"
                      onClick={handleSubmit}
                      disabled={saving}
                      style={{ width: '100%', padding: '0.95rem', background: '#ED0007', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 14px rgba(237,0,7,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem' }}>
                      {saving ? (
                        <>
                          <span style={{ width: '18px', height: '18px', border: '2.5px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'mp_spin .7s linear infinite' }} />
                          Saving…
                        </>
                      ) : 'Save Profile'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </main>

        <Footer />
      </div>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Close image menu on outside click */}
      {showImgMenu && (
        <div onClick={() => setShowImgMenu(false)} style={{ position: 'fixed', inset: 0, zIndex: 99 }} />
      )}
    </>
  );
}

export default function MyProfilePage() {
  return (
    <Suspense>
      <MyProfileInner />
    </Suspense>
  );
}