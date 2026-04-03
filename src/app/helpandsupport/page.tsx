'use client';

import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Swal from 'sweetalert2';
import {
  adminContactApi,
  complaintTypesApi,
  createComplaintApi,
} from '@/services/authService';
import {
  type AdminContactResponseModel,
  type ComplaintTypeItem,
} from '@/services/models/authModel';

export default function HelpAndSupportPage() {
  const [contact,        setContact]        = React.useState<AdminContactResponseModel | null>(null);
  const [complaintTypes, setComplaintTypes] = React.useState<ComplaintTypeItem[]>([]);
  const [selectedType,   setSelectedType]   = React.useState('');
  const [description,    setDescription]    = React.useState('');
  const [loading,        setLoading]        = React.useState(true);
  const [submitting,     setSubmitting]     = React.useState(false);
  const [isLoggedIn,     setIsLoggedIn]     = React.useState(false);

  // ── Detect auth on client — no redirect, no popup ────────────────────────
  React.useEffect(() => {
    const token =
      localStorage.getItem('auth_token') ||
      sessionStorage.getItem('auth_token') ||
      '';
    setIsLoggedIn(!!token);
  }, []);

  // ── Fetch data once auth is known ────────────────────────────────────────
  // Guest  → only adminContactApi (no auth needed)
  // Logged → adminContactApi + complaintTypesApi in parallel
  React.useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      if (isLoggedIn) {
        const [contactRes, typesRes] = await Promise.all([
          adminContactApi(),
          complaintTypesApi(),
        ]);
        if (contactRes.isSuccess) setContact(contactRes);
        if (typesRes.isSuccess)   setComplaintTypes(typesRes.types);
      } else {
        const contactRes = await adminContactApi();
        if (contactRes.isSuccess) setContact(contactRes);
      }
      setLoading(false);
    };
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  // ── Submit complaint (logged-in only) ─────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedType) {
      Swal.fire({
        icon              : 'warning',
        title             : 'Select Complaint Type',
        text              : 'Please select a complaint type before submitting.',
        confirmButtonText : 'OK',
        confirmButtonColor: '#ED0007',
      });
      return;
    }

    if (!description.trim()) {
      Swal.fire({
        icon              : 'warning',
        title             : 'Description Required',
        text              : 'Please enter a description of your issue.',
        confirmButtonText : 'OK',
        confirmButtonColor: '#ED0007',
      });
      return;
    }

    const userId = localStorage.getItem('user_id') ?? '';
    if (!userId) {
      Swal.fire({
        icon              : 'error',
        title             : 'Not Logged In',
        text              : 'You must be logged in to submit a complaint.',
        confirmButtonText : 'OK',
        confirmButtonColor: '#ED0007',
      });
      return;
    }

    setSubmitting(true);
    const res = await createComplaintApi({
      user_id     : userId,
      complaint_id: selectedType,
      description : description.trim(),
    });
    setSubmitting(false);

    if (res.isSuccess) {
      setSelectedType('');
      setDescription('');
      Swal.fire({
        icon              : 'success',
        title             : 'Complaint Submitted!',
        text              : res.message || 'Your complaint has been submitted successfully. We will get back to you soon.',
        confirmButtonText : 'Done',
        confirmButtonColor: '#ED0007',
      });
    } else {
      Swal.fire({
        icon              : 'error',
        title             : 'Submission Failed',
        text              : res.message || 'Failed to submit complaint. Please try again.',
        confirmButtonText : 'Try Again',
        confirmButtonColor: '#ED0007',
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <Header />

      <main style={{ flex: 1, maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '2rem 1.5rem' }}>

        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, color: '#222', marginBottom: '2rem' }}>
          Help &amp; Support
        </h1>

        <div style={{
          display            : 'grid',
          // Two columns when logged in (contact + form), single column for guests
          gridTemplateColumns: isLoggedIn ? 'repeat(auto-fit, minmax(280px, 1fr))' : '1fr',
          maxWidth           : isLoggedIn ? undefined : '480px',
          gap                : '2rem',
          alignItems         : 'start',
        }}>

          {/* ── Left / Only: Contact Info (always visible to everyone) ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {loading ? (
              <>
                <ContactSkeleton />
                <ContactSkeleton />
              </>
            ) : contact ? (
              <>
                {/* Email Card */}
                <div style={cardStyle}>
                  <div style={{ ...iconWrapStyle, backgroundColor: '#fce8e8' }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M20 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6C22 4.9 21.1 4 20 4Z"
                        stroke="#EA4335" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
                      />
                      <path
                        d="M22 6L12 13L2 6"
                        stroke="#EA4335" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <p style={contactLabelStyle}>Email</p>
                    <a
                      href={`mailto:${contact.contactEmail}`}
                      style={{ ...contactValueStyle, textDecoration: 'none', color: '#222' }}
                    >
                      {contact.contactEmail}
                    </a>
                  </div>
                </div>

                {/* WhatsApp Card */}
                <div style={cardStyle}>
                  <div style={{ ...iconWrapStyle, backgroundColor: '#e8f8ef' }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                      <path
                        fillRule="evenodd" clipRule="evenodd"
                        d="M12 2C6.477 2 2 6.477 2 12C2 13.89 2.525 15.655 3.438 17.168L2.073 21.927L6.965 20.587C8.43 21.384 10.162 21.838 12 21.838C17.523 21.838 22 17.361 22 11.838C22 6.477 17.523 2 12 2Z"
                        fill="#25D366"
                      />
                      <path
                        fillRule="evenodd" clipRule="evenodd"
                        d="M9.15 7.5C8.95 7.04 8.6 7.05 8.38 7.04C8.19 7.03 7.97 7.03 7.75 7.03C7.53 7.03 7.18 7.11 6.89 7.43C6.59 7.75 5.75 8.54 5.75 10.14C5.75 11.74 6.91 13.28 7.07 13.5C7.24 13.72 9.38 17.12 12.72 18.5C15.47 19.65 16.05 19.43 16.66 19.37C17.27 19.31 18.63 18.57 18.9 17.81C19.17 17.05 19.17 16.4 19.08 16.26C18.99 16.12 18.77 16.03 18.44 15.87C18.11 15.71 16.52 14.92 16.22 14.81C15.92 14.7 15.7 14.65 15.48 14.97C15.26 15.29 14.64 16.03 14.44 16.25C14.25 16.47 14.05 16.5 13.72 16.34C13.39 16.18 12.34 15.84 11.1 14.72C10.13 13.85 9.48 12.78 9.29 12.45C9.1 12.12 9.27 11.94 9.43 11.78C9.58 11.63 9.76 11.38 9.92 11.19C10.08 11 10.13 10.86 10.24 10.64C10.35 10.42 10.29 10.23 10.21 10.07C10.13 9.91 9.5 8.3 9.15 7.5Z"
                        fill="white"
                      />
                    </svg>
                  </div>
                  <div>
                    <p style={contactLabelStyle}>WhatsApp</p>
                    <a
                      href={`https://wa.me/${contact.contactWhatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ ...contactValueStyle, textDecoration: 'none', color: '#222' }}
                    >
                      +{contact.contactWhatsapp}
                    </a>
                  </div>
                </div>

                {/* Guest nudge — only shown when not logged in */}
                {!isLoggedIn && (
                  <p style={{ fontSize: '0.85rem', color: '#888', marginTop: '0.5rem' }}>
                    Log in to submit a complaint directly from this page.
                  </p>
                )}
              </>
            ) : (
              <p style={{ fontSize: '0.9rem', color: '#888' }}>
                Unable to load contact details.
              </p>
            )}
          </div>

          {/* ── Right: Complaint Form — only when logged in ── */}
          {isLoggedIn && (
            <div>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                {/* Complaint Type */}
                <div>
                  <label style={labelStyle} htmlFor="complaintType">
                    Complaint Type
                  </label>
                  <div style={{ position: 'relative' }}>
                    <select
                      id="complaintType"
                      value={selectedType}
                      onChange={e => setSelectedType(e.target.value)}
                      disabled={loading}
                      style={selectStyle}
                    >
                      <option value="">
                        {loading ? 'Loading...' : 'Select complaint type'}
                      </option>
                      {complaintTypes.map(type => (
                        <option key={type.id} value={String(type.id)}>
                          {type.name}
                        </option>
                      ))}
                    </select>
                    <svg
                      style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                      width="14" height="14" viewBox="0 0 24 24" fill="none"
                      stroke="#888" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6"/>
                    </svg>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label style={labelStyle} htmlFor="description">
                    Description
                  </label>
                  <textarea
                    id="description"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Describe your issue..."
                    rows={5}
                    style={textareaStyle}
                  />
                </div>

                {/* Submit */}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="submit"
                    disabled={submitting || loading}
                    style={{
                      ...submitBtnStyle,
                      opacity: submitting || loading ? 0.7 : 1,
                      cursor : submitting || loading ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {submitting ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={spinnerStyle} />
                        Submitting…
                      </span>
                    ) : 'Submit'}
                  </button>
                </div>

              </form>
            </div>
          )}

        </div>
      </main>

      <Footer />

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        select:focus, textarea:focus { outline: 2px solid #ED0007; outline-offset: -1px; }
      `}</style>
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function ContactSkeleton() {
  return (
    <div style={{ ...cardStyle, opacity: 0.45 }}>
      <div style={{ ...iconWrapStyle, backgroundColor: '#e8e8e8' }} />
      <div style={{ flex: 1 }}>
        <div style={{ height: '11px', width: '50px', backgroundColor: '#e8e8e8', borderRadius: '4px', marginBottom: '7px' }} />
        <div style={{ height: '14px', width: '170px', backgroundColor: '#e8e8e8', borderRadius: '4px' }} />
      </div>
    </div>
  );
}

// ── Shared styles ─────────────────────────────────────────────────────────────
const cardStyle: React.CSSProperties = {
  display        : 'flex',
  alignItems     : 'center',
  gap            : '14px',
  backgroundColor: '#fff',
  border         : '1px solid #ebebeb',
  borderRadius   : '12px',
  padding        : '16px 20px',
  boxShadow      : '0 1px 4px rgba(0,0,0,0.05)',
};

const iconWrapStyle: React.CSSProperties = {
  width         : '46px',
  height        : '46px',
  borderRadius  : '50%',
  display       : 'flex',
  alignItems    : 'center',
  justifyContent: 'center',
  flexShrink    : 0,
};

const contactLabelStyle: React.CSSProperties = {
  fontSize: '0.75rem',
  color   : '#888',
  margin  : '0 0 2px 0',
};

const contactValueStyle: React.CSSProperties = {
  fontSize  : '0.9rem',
  fontWeight: 500,
  color     : '#222',
};

const labelStyle: React.CSSProperties = {
  display     : 'block',
  fontSize    : '0.88rem',
  fontWeight  : 500,
  color       : '#333',
  marginBottom: '6px',
};

const selectStyle: React.CSSProperties = {
  width           : '100%',
  height          : '44px',
  border          : '1px solid #ddd',
  borderRadius    : '8px',
  padding         : '0 36px 0 12px',
  fontSize        : '0.9rem',
  color           : '#333',
  backgroundColor : '#fff',
  appearance      : 'none',
  WebkitAppearance: 'none',
  cursor          : 'pointer',
};

const textareaStyle: React.CSSProperties = {
  width          : '100%',
  border         : '1px solid #ddd',
  borderRadius   : '8px',
  padding        : '10px 12px',
  fontSize       : '0.9rem',
  color          : '#333',
  resize         : 'vertical',
  fontFamily     : 'inherit',
  backgroundColor: '#fff',
  boxSizing      : 'border-box',
  minHeight      : '110px',
};

const submitBtnStyle: React.CSSProperties = {
  backgroundColor: '#ED0007',
  color          : 'white',
  border         : 'none',
  borderRadius   : '8px',
  padding        : '10px 32px',
  fontSize       : '0.9rem',
  fontWeight     : 500,
  display        : 'flex',
  alignItems     : 'center',
  gap            : '8px',
};

const spinnerStyle: React.CSSProperties = {
  width          : '14px',
  height         : '14px',
  border         : '2px solid rgba(255,255,255,0.35)',
  borderTopColor : 'white',
  borderRadius   : '50%',
  display        : 'inline-block',
  animation      : 'spin 0.7s linear infinite',
  flexShrink     : 0,
};