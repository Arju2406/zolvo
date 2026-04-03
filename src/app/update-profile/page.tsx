'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { updateProfileApi } from '@/services/authService';

const STATIC_ADDR_TYPES = [
  { id: 1, name: 'Home',   image: 'http://18.188.82.54/zolvo/uploads/address_type/home.png'   },
  { id: 2, name: 'Office', image: 'http://18.188.82.54/zolvo/uploads/address_type/office.png' },
  { id: 3, name: 'Others', image: 'http://18.188.82.54/zolvo/uploads/address_type/others.png' },
];

const STATIC_COUNTRIES = [
  { id: 1, code: 'ES', name: 'SPAIN',       phonecode: '+34', minDigit: 9,  maxDigit: 9,  country_flag: 'http://18.188.82.54/zolvo/public/uploads/country_flags/spain.png'       },
  { id: 2, code: 'DE', name: 'GERMANY',     phonecode: '+49', minDigit: 10, maxDigit: 11, country_flag: 'http://18.188.82.54/zolvo/public/uploads/country_flags/germany.png'     },
  { id: 3, code: 'AT', name: 'AUSTRIA',     phonecode: '+43', minDigit: 4,  maxDigit: 13, country_flag: 'http://18.188.82.54/zolvo/public/uploads/country_flags/austria.png'     },
  { id: 4, code: 'CH', name: 'SWITZERLAND', phonecode: '+41', minDigit: 10, maxDigit: 10, country_flag: 'http://18.188.82.54/zolvo/public/uploads/country_flags/switzerland.png' },
];

interface CountryItem {
  id          : number;
  code        : string;
  name        : string;
  phonecode   : string;
  minDigit    : number;
  maxDigit    : number;
  country_flag: string;
}
interface FormState {
  name    : string;
  email   : string;
  mobile  : string;
  location: string;
}
interface FormErrors {
  name?        : string;
  mobile?      : string;
  terms?       : string;
  address_type?: string;
}
interface SelectedLocation {
  lat    : number | string;
  lng    : number | string;
  address: string;
  zipCode: string;
}

const DRAFT_KEY          = 'update_profile_draft';
const DRAFT_LOC_KEY      = 'update_profile_draft_loc';
const DRAFT_TERMS_KEY    = 'update_profile_draft_terms';
const DRAFT_ADDR_KEY     = 'update_profile_draft_addr_id';
const DRAFT_DOOR_KEY     = 'update_profile_draft_door';
const DRAFT_LANDMARK_KEY = 'update_profile_draft_landmark';
const DRAFT_COUNTRY_KEY  = 'update_profile_draft_country_id';  // ← new

const ALL_SESSION_KEYS = [
  DRAFT_KEY, DRAFT_LOC_KEY, DRAFT_TERMS_KEY, DRAFT_ADDR_KEY,
  DRAFT_DOOR_KEY, DRAFT_LANDMARK_KEY, DRAFT_COUNTRY_KEY,
  'otp_email', 'profile_userId', 'profile_email', 'profile_mobile',
  'selected_location',
];

export default function UpdateProfilePage() {
  const router = useRouter();

  const [userId,          setUserId]          = React.useState('');
  const [form,            setForm]            = React.useState<FormState>({ name: '', email: '', mobile: '', location: '' });
  const [acceptTerms,     setAcceptTerms]     = React.useState(false);
  const [termsUrl,        setTermsUrl]        = React.useState('');
  const [showTerms, setShowTerms] = React.useState(false);
  const [loading,         setLoading]         = React.useState(false);
  const [error,           setError]           = React.useState('');
  const [errors,          setErrors]          = React.useState<FormErrors>({});
  const [selectedLoc,     setSelectedLoc]     = React.useState<SelectedLocation | null>(null);
  const [selectedTypeId,  setSelectedTypeId]  = React.useState<number | null>(null);
  const [selectedCountry, setSelectedCountry] = React.useState<CountryItem>(STATIC_COUNTRIES[0]);
  const [showDropdown,    setShowDropdown]    = React.useState(false);
  const [countrySearch,   setCountrySearch]   = React.useState('');
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const BASE_URL = 'http://18.188.82.54/zolvo/api';

  // ── Close dropdown on outside click ──────────────────────────────────────
  React.useEffect(() => {
    const h = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
        setCountrySearch('');
      }
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  // ── On mount ──────────────────────────────────────────────────────────────
  React.useEffect(() => {
    const uid     = localStorage.getItem('user_id') ?? '';
    const userRaw = localStorage.getItem('user');
    const user    = userRaw ? JSON.parse(userRaw) : null;

    const draftRaw = sessionStorage.getItem(DRAFT_KEY);
    const draft    = draftRaw ? JSON.parse(draftRaw) : null;

    const email  = draft?.email  || user?.email    || sessionStorage.getItem('otp_email') || '';
    const mobile = draft?.mobile || user?.mobile   || '';
    const name   = draft?.name   || user?.fullName || '';

    const freshRaw = sessionStorage.getItem('selected_location');
    const draftLoc = sessionStorage.getItem(DRAFT_LOC_KEY);
    const locRaw   = freshRaw || draftLoc;

    if (locRaw) {
      try {
        const loc: SelectedLocation = JSON.parse(locRaw);
        setSelectedLoc(loc);
        setForm({ name, email, mobile, location: loc.address });
        if (freshRaw) {
          sessionStorage.removeItem('selected_location');
          sessionStorage.setItem(DRAFT_LOC_KEY, locRaw);
        }
      } catch {
        setForm({ name, email, mobile, location: draft?.location || '' });
      }
    } else {
      setForm({ name, email, mobile, location: draft?.location || '' });
    }

    if (sessionStorage.getItem(DRAFT_TERMS_KEY) === 'true') setAcceptTerms(true);

    const savedAddrId = sessionStorage.getItem(DRAFT_ADDR_KEY);
    if (savedAddrId) setSelectedTypeId(Number(savedAddrId));

    // ── Restore selected country ─────────────────────────────────────────
    const savedCountryId = sessionStorage.getItem(DRAFT_COUNTRY_KEY);
    if (savedCountryId) {
      const found = STATIC_COUNTRIES.find(c => c.id === Number(savedCountryId));
      if (found) setSelectedCountry(found);
    }

    setUserId(uid);
    sessionStorage.removeItem('profile_email');
    sessionStorage.removeItem('profile_mobile');
  }, []);

  // ── Return from location picker via browser back ──────────────────────────
  React.useEffect(() => {
    const onFocus = () => {
      const freshRaw = sessionStorage.getItem('selected_location');
      if (!freshRaw) return;
      try {
        const loc: SelectedLocation = JSON.parse(freshRaw);
        sessionStorage.removeItem('selected_location');
        sessionStorage.setItem(DRAFT_LOC_KEY, freshRaw);
        setSelectedLoc(loc);
        setForm(f => {
          const updated = { ...f, location: loc.address };
          sessionStorage.setItem(DRAFT_KEY, JSON.stringify(updated));
          return updated;
        });
        const savedId = sessionStorage.getItem(DRAFT_ADDR_KEY);
        if (savedId) setSelectedTypeId(Number(savedId));
      } catch {}
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  // ── Fetch terms URL ───────────────────────────────────────────────────────
  React.useEffect(() => {
    fetch(`${BASE_URL}/terms-link`)
      .then(r => r.json())
      .then(d => { if (d?.status === 1 && d?.data?.terms_url) setTermsUrl(d.data.terms_url); })
      .catch(() => {});
  }, []);

  // ── Helpers ───────────────────────────────────────────────────────────────
  const persistDraft = (updated: FormState) =>
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(updated));

  const countryLabel = (c: CountryItem) =>
    c.name.charAt(0) + c.name.slice(1).toLowerCase();

  const digitHint = (c: CountryItem = selectedCountry) =>
    c.minDigit === c.maxDigit
      ? `${c.minDigit} digits`
      : `${c.minDigit}–${c.maxDigit} digits`;

  // ── Mobile validation ─────────────────────────────────────────────────────
  const validateMobile = (v: string, country = selectedCountry): { valid: boolean; message: string } => {
    const digits = v.trim();
    const { minDigit, maxDigit } = country;
    const label = countryLabel(country);

    if (!digits)
      return { valid: false, message: 'Mobile number is required.' };
    if (minDigit === maxDigit && digits.length !== minDigit)
      return { valid: false, message: `${label} number must be exactly ${minDigit} digits.` };
    if (digits.length < minDigit)
      return { valid: false, message: `${label} number must be at least ${minDigit} digits.` };
    if (digits.length > maxDigit)
      return { valid: false, message: `${label} number must be at most ${maxDigit} digits.` };

    return { valid: true, message: '' };
  };

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.name.trim())                e.name         = 'Name is required.';
    else if (form.name.trim().length < 2) e.name         = 'Name must be at least 2 characters.';
    const mob = validateMobile(form.mobile);
    if (!mob.valid)                       e.mobile       = mob.message;
    if (!selectedTypeId)                  e.address_type = 'Please select an address type.';
    if (!acceptTerms)                     e.terms        = 'You must accept the Terms & Conditions.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (field: keyof FormState, value: string) => {
    setForm(f => { const u = { ...f, [field]: value }; persistDraft(u); return u; });
    setErrors(e => ({ ...e, [field]: '' }));
    setError('');
  };

  const handleBlur = (field: keyof FormState) => {
    const e = { ...errors };
    if (field === 'name') {
      if (!form.name.trim())                e.name = 'Name is required.';
      else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters.';
      else delete e.name;
    }
    if (field === 'mobile') {
      const mob = validateMobile(form.mobile);
      if (!mob.valid) e.mobile = mob.message;
      else delete e.mobile;
    }
    setErrors(e);
  };

  // ── Country change — persist + re-validate immediately ────────────────────
  const handleCountryChange = (c: CountryItem) => {
    setSelectedCountry(c);
    setShowDropdown(false);
    setCountrySearch('');
    sessionStorage.setItem(DRAFT_COUNTRY_KEY, String(c.id)); // ← persist
    if (form.mobile) {
      const mob = validateMobile(form.mobile, c);
      setErrors(prev => mob.valid
        ? { ...prev, mobile: undefined }
        : { ...prev, mobile: mob.message }
      );
    }
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);

    const draftDoor     = sessionStorage.getItem(DRAFT_DOOR_KEY)     ?? '';
    const draftLandmark = sessionStorage.getItem(DRAFT_LANDMARK_KEY) ?? '';

    const result = await updateProfileApi({
      user_id     : userId,
      name        : form.name.trim(),
      email       : form.email.trim(),
      mobile      : form.mobile.trim(),
      country_code: selectedCountry.phonecode,
      accept_term : acceptTerms ? 1 : 0,
      latitude    : selectedLoc ? String(selectedLoc.lat) : '0',
      longitude   : selectedLoc ? String(selectedLoc.lng) : '0',
      zip_code    : selectedLoc?.zipCode ?? '',
      address_type: String(selectedTypeId),
      location    : selectedLoc?.address ?? form.location.trim(),
      landmark    : draftLandmark,
      door_no     : draftDoor,
    });
    setLoading(false);

    if (result.isSuccess) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('token_expiry');
      localStorage.removeItem('user');
      localStorage.removeItem('user_id');
      result.saveToStorage();
      ALL_SESSION_KEYS.forEach(k => sessionStorage.removeItem(k));
      router.push('/language-update');
    } else {
      const msg = result.message || '';
      const isMobileErr = /mobile|phone|digit/i.test(msg);
      if (isMobileErr) {
        const { minDigit, maxDigit } = selectedCountry;
        const label = countryLabel(selectedCountry);
        const rule  = minDigit === maxDigit ? `${minDigit} digits` : `${minDigit}–${maxDigit} digits`;
        setErrors(e => ({ ...e, mobile: `${label} numbers must be ${rule}.` }));
      } else {
        setError(msg || 'Something went wrong. Please try again.');
      }
    }
  };

  const filteredCountries = STATIC_COUNTRIES.filter(c =>
    c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
    c.phonecode.includes(countrySearch)
  );

  return (
    <>
      <style>{`
        @keyframes spin     { to { transform: rotate(360deg) } }
        @keyframes fadeDown { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
        *, *::before, *::after { box-sizing: border-box; }

        .up-input {
          width:100%; padding:0.78rem 1rem;
          border:1.5px solid #e5e5e5; border-radius:10px;
          font-size:0.9rem; color:#222; background:#fff;
          outline:none; transition:border-color 0.2s, box-shadow 0.2s;
        }
        .up-input:focus { border-color:#ED0007; box-shadow:0 0 0 3px rgba(237,0,7,0.08); }
        .up-input::placeholder { color:#bbb; }
        .up-input.err { border-color:#ED0007; }
        .up-input:read-only { background:#f8f8f8; color:#999; cursor:not-allowed; }

        .up-label { display:block; font-weight:600; font-size:0.83rem; color:#444; margin-bottom:0.4rem; }
        .up-err   { color:#ED0007; font-size:0.76rem; margin:0.28rem 0 0; }
        .up-hint  { color:#aaa; font-size:0.72rem; margin:0.22rem 0 0; }

        .up-btn {
          width:100%; padding:0.88rem;
          background:#ED0007; color:#fff; border:none; border-radius:10px;
          font-size:0.97rem; font-weight:700; cursor:pointer;
          transition:background 0.2s, transform 0.1s;
          display:flex; align-items:center; justify-content:center; gap:0.5rem;
        }
        .up-btn:hover:not(:disabled)  { background:#c50006; }
        .up-btn:active:not(:disabled) { transform:scale(0.985); }
        .up-btn:disabled { opacity:0.65; cursor:not-allowed; }

        .up-terms-cb {
          appearance:none; -webkit-appearance:none;
          width:17px; height:17px; min-width:17px;
          border:2px solid #d1d1d1; border-radius:4px;
          cursor:pointer; background:#fff; position:relative;
          transition:all 0.2s; margin-top:2px;
        }
        .up-terms-cb:checked { background:#ED0007; border-color:#ED0007; }
        .up-terms-cb:checked::after {
          content:''; position:absolute;
          top:1px; left:4px; width:5px; height:8px;
          border:2px solid #fff; border-top:none; border-left:none;
          transform:rotate(45deg);
        }
        .up-terms-cb:focus { box-shadow:0 0 0 3px rgba(237,0,7,0.12); outline:none; }

        .loc-field:hover { border-color:#ED0007 !important; }

        .cc-trigger { transition:border-color 0.18s, background 0.18s; }
        .cc-trigger:hover { border-color:#ED0007 !important; background:#fff8f8 !important; }

        .cc-item { transition:background 0.12s; }
        .cc-item:hover  { background:#f5f5f5 !important; }
        .cc-item.active { background:#fff5f5 !important; }

        .at-card {
          flex:1; display:flex; flex-direction:column; align-items:center;
          justify-content:center; gap:0.5rem; padding:0.85rem 0.5rem;
          border:1.5px solid #e5e5e5; border-radius:12px;
          background:#fff; cursor:pointer; transition:all 0.18s;
        }
        .at-card:hover { border-color:#ED0007; background:#fff8f8; }
        .at-card:hover .at-label { color:#ED0007; }
        .at-card.sel { border-color:#ED0007; background:#fff5f5; box-shadow:0 0 0 3px rgba(237,0,7,0.09); }
        .at-card.sel .at-label { color:#ED0007; font-weight:700; }
        .at-label { font-size:0.8rem; font-weight:600; color:#555; user-select:none; transition:color 0.15s; }
      `}</style>

      <div style={{ minHeight:'100vh', background:'#f0f0f0', display:'flex', alignItems:'center', justifyContent:'center', padding:'1.5rem' }}>
        <div style={{ background:'#fff', borderRadius:'20px', boxShadow:'0 4px 32px rgba(0,0,0,0.09)', padding:'2.5rem 2.25rem', width:'100%', maxWidth:'560px' }}>

          <h1 style={{ textAlign:'center', fontSize:'1.55rem', fontWeight:800, color:'#111', margin:'0 0 0.35rem' }}>
            Update Profile
          </h1>
          <p style={{ textAlign:'center', color:'#999', fontSize:'0.88rem', margin:'0 0 2rem' }}>
            Seems you are new here. Let&apos;s set up your profile.
          </p>

          {error && (
            <div style={{ background:'#fff5f5', border:'1px solid #fecaca', borderRadius:'8px', padding:'0.7rem 1rem', marginBottom:'1.5rem', color:'#ED0007', fontSize:'0.84rem' }}>
              {error}
            </div>
          )}

          {/* Row 1: Name + Email */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.85rem 1.1rem', marginBottom:'0.85rem' }}>
            <div>
              <label className="up-label">Name *</label>
              <input
                className={`up-input${errors.name ? ' err' : ''}`}
                type="text"
                placeholder="Your full name"
                value={form.name}
                onChange={e => handleChange('name', e.target.value)}
                onBlur={() => handleBlur('name')}
                maxLength={60}
              />
              {errors.name && <p className="up-err">{errors.name}</p>}
            </div>
            <div>
              <label className="up-label">Email Address</label>
              <input
                className="up-input"
                type="email"
                value={form.email}
                readOnly
                placeholder="Email address"
              />
            </div>
          </div>

          {/* Row 2: Mobile with country code */}
          <div style={{ marginBottom:'0.85rem' }}>
            <label className="up-label">Mobile Number *</label>
            <div style={{ display:'flex', gap:'0.55rem', alignItems:'stretch' }}>

              {/* Country code picker */}
              <div ref={dropdownRef} style={{ position:'relative', flexShrink:0 }}>
                <button
                  type="button"
                  className="cc-trigger"
                  onClick={() => { setShowDropdown(v => !v); setCountrySearch(''); }}
                  style={{ height:'100%', minHeight:'44px', padding:'0 0.7rem', border:'1.5px solid #e5e5e5', borderRadius:'10px', background:'#fff', cursor:'pointer', display:'flex', alignItems:'center', gap:'5px' }}>
                  <img
                    src={selectedCountry.country_flag}
                    alt={selectedCountry.code}
                    style={{ width:'22px', height:'15px', objectFit:'cover', borderRadius:'2px', border:'1px solid #eee', flexShrink:0 }}
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                  <span style={{ fontSize:'0.86rem', fontWeight:600, color:'#222', userSelect:'none' }}>
                    {selectedCountry.phonecode}
                  </span>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2.5" strokeLinecap="round"
                    style={{ marginLeft:'1px', transform:showDropdown ? 'rotate(180deg)' : 'none', transition:'transform 0.18s', flexShrink:0 }}>
                    <path d="m6 9 6 6 6-6"/>
                  </svg>
                </button>

                {showDropdown && (
                  <div style={{ position:'absolute', top:'calc(100% + 5px)', left:0, minWidth:'260px', background:'#fff', border:'1.5px solid #e5e5e5', borderRadius:'12px', boxShadow:'0 8px 28px rgba(0,0,0,0.11)', zIndex:9999, overflow:'hidden', animation:'fadeDown 0.16s ease' }}>
                    <div style={{ padding:'0.55rem 0.7rem', borderBottom:'1px solid #f0f0f0' }}>
                      <input
                        autoFocus
                        placeholder="Search country or code…"
                        value={countrySearch}
                        onChange={e => setCountrySearch(e.target.value)}
                        style={{ width:'100%', padding:'0.4rem 0.6rem', border:'1.5px solid #e5e5e5', borderRadius:'7px', fontSize:'0.8rem', outline:'none', color:'#222', background:'#fafafa' }}
                      />
                    </div>
                    <div style={{ maxHeight:'200px', overflowY:'auto' }}>
                      {filteredCountries.length === 0 ? (
                        <div style={{ padding:'0.9rem', textAlign:'center', color:'#bbb', fontSize:'0.8rem' }}>No results</div>
                      ) : filteredCountries.map(c => (
                        <button
                          key={c.id}
                          type="button"
                          className={`cc-item${selectedCountry.id === c.id ? ' active' : ''}`}
                          onClick={() => handleCountryChange(c)}
                          style={{ width:'100%', display:'flex', alignItems:'center', gap:'9px', padding:'0.55rem 0.85rem', border:'none', background:'none', cursor:'pointer', textAlign:'left' }}>
                          <img
                            src={c.country_flag}
                            alt={c.code}
                            style={{ width:'26px', height:'17px', objectFit:'cover', borderRadius:'2px', border:'1px solid #eee', flexShrink:0 }}
                            onError={e => { (e.target as HTMLImageElement).style.visibility = 'hidden'; }}
                          />
                          <span style={{ flex:1, fontSize:'0.84rem', color:'#333', fontWeight:500 }}>
                            {countryLabel(c)}
                          </span>
                          <span style={{ fontSize:'0.75rem', color:'#bbb', fontWeight:500 }}>
                            {c.minDigit === c.maxDigit ? `${c.minDigit}d` : `${c.minDigit}–${c.maxDigit}d`}
                          </span>
                          <span style={{ fontSize:'0.82rem', fontWeight:700, color:selectedCountry.id === c.id ? '#ED0007' : '#aaa' }}>
                            {c.phonecode}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile input */}
              <input
                className={`up-input${errors.mobile ? ' err' : ''}`}
                type="tel"
                placeholder={`Enter ${digitHint()}`}
                value={form.mobile}
                onChange={e =>
                  handleChange('mobile', e.target.value.replace(/\D/g, '').slice(0, selectedCountry.maxDigit))
                }
                onBlur={() => handleBlur('mobile')}
                maxLength={selectedCountry.maxDigit}
                style={{ flex:1 }}
              />
            </div>

            {/* Hint / error */}
            {errors.mobile ? (
              <p className="up-err">{errors.mobile}</p>
            ) : (
              <p className="up-hint">
                {countryLabel(selectedCountry)} requires {digitHint()}
              </p>
            )}
          </div>

          {/* Row 3: Location */}
          <div style={{ marginBottom:'0.85rem' }}>
            <label className="up-label">Location</label>
            <div
              className="loc-field"
              onClick={() => { persistDraft(form); router.push('/select-location'); }}
              style={{ position:'relative', cursor:'pointer', border:`1.5px solid ${selectedLoc ? '#ED0007' : '#e5e5e5'}`, borderRadius:'10px', padding:'0.78rem 2.5rem 0.78rem 1rem', fontSize:'0.9rem', color:selectedLoc ? '#222' : '#bbb', background:'#fff', userSelect:'none', minHeight:'44px', lineHeight:1.4, overflowWrap:'break-word', transition:'border-color 0.2s' }}>
              {form.location || 'Search location…'}
              <span style={{ position:'absolute', right:'11px', top:'50%', transform:'translateY(-50%)', display:'flex' }}>
                {selectedLoc
                  ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#bbb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                }
              </span>
            </div>
            {selectedLoc?.zipCode && (
              <p style={{ fontSize:'0.73rem', color:'#999', margin:'0.22rem 0 0' }}>PIN: {selectedLoc.zipCode}</p>
            )}
          </div>

          {/* Row 4: Address Type */}
          <div style={{ marginBottom:'1.25rem' }}>
            <label className="up-label">Address Type *</label>
            <div style={{ display:'flex', gap:'0.75rem' }}>
              {STATIC_ADDR_TYPES.map(t => (
                <button
                  key={t.id}
                  type="button"
                  className={`at-card${selectedTypeId === t.id ? ' sel' : ''}`}
                  onClick={() => {
                    setSelectedTypeId(t.id);
                    sessionStorage.setItem(DRAFT_ADDR_KEY, String(t.id));
                    setErrors(e => ({ ...e, address_type: '' }));
                  }}>
                  <img
                    src={t.image}
                    alt={t.name}
                    style={{ width:'28px', height:'28px', objectFit:'contain' }}
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                  <span className="at-label">{t.name}</span>
                </button>
              ))}
            </div>
            {errors.address_type && <p className="up-err">{errors.address_type}</p>}
          </div>

          {/* Row 5: Terms */}
          <div style={{ marginBottom:'1.5rem' }}>
            <label style={{ display:'flex', alignItems:'flex-start', gap:'0.6rem', cursor:'pointer' }}>
              <input
  type="checkbox"
  className="up-terms-cb"
  checked={acceptTerms}
  onChange={e => {
    const checked = e.target.checked;

    if (checked) {
      setShowTerms(true);   // 🔥 open terms popup
      setAcceptTerms(false); // wait for user confirmation
    } else {
      setAcceptTerms(false);
    }

    sessionStorage.setItem(DRAFT_TERMS_KEY, String(checked));
    setErrors(err => ({ ...err, terms: '' }));
  }}
/>
              <span style={{ fontSize:'0.86rem', color:'#555', lineHeight:1.55 }}>
                I agree to the{' '}
                {termsUrl
                  ? <a href={termsUrl} target="_blank" rel="noopener noreferrer"
                      style={{ color:'#ED0007', fontWeight:600, textDecoration:'none' }}
                      onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
                      onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}>
                      Terms &amp; Conditions
                    </a>
                  : <span
  onClick={() => setShowTerms(true)}
  style={{ color:'#ED0007', fontWeight:600, cursor:'pointer' }}
>
  Terms & Conditions
</span>
                }
              </span>
            </label>
            {errors.terms && <p className="up-err" style={{ marginLeft:'1.55rem' }}>{errors.terms}</p>}
          </div>

          {/* Submit */}
          <button className="up-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <>
                <span style={{ width:'15px', height:'15px', border:'2px solid rgba(255,255,255,0.4)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.7s linear infinite', display:'inline-block' }} />
                Saving…
              </>
            ) : 'Submit'}
          </button>

        </div>
      </div>

      {showTerms && (
  <div
    onClick={() => setShowTerms(false)}
    style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 99999,
      padding: '1rem'
    }}
  >
    <div
      onClick={e => e.stopPropagation()}
      style={{
        background: '#fff',
        width: '100%',
        maxWidth: '800px',
        height: '80vh',
        borderRadius: '12px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Header */}
      <div style={{
        padding: '1rem',
        borderBottom: '1px solid #eee',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h3 style={{ margin: 0 }}>Terms & Conditions</h3>
        <button onClick={() => setShowTerms(false)}>✕</button>
      </div>

      {/* Content */}
      <iframe
        src={termsUrl || 'http://18.188.82.54/zolvo/terms-condition'}
        style={{ flex: 1, border: 'none' }}
      />

      {/* Accept Button */}
      <div style={{ padding: '1rem', borderTop: '1px solid #eee' }}>
        <button
          style={{
            width: '100%',
            padding: '0.8rem',
            background: '#ED0007',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
          onClick={() => {
            setAcceptTerms(true);
            setShowTerms(false);
            sessionStorage.setItem(DRAFT_TERMS_KEY, 'true');
          }}
        >
          Accept & Continue
        </button>
      </div>
    </div>
  </div>
)}
    </>

    
  );
}