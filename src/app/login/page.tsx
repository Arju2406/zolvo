'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { loginApi } from '@/services/authService';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]     = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError]     = React.useState('');

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const handleSubmit = async () => {
    if (!email.trim())         { setError('Please enter your email address.'); return; }
    if (!validateEmail(email)) { setError('Please enter a valid email address.'); return; }

    setError('');
    setLoading(true);
    const result = await loginApi(email.trim());
    setLoading(false);

    if (result.isSuccess) {
      // Pass email via sessionStorage (Next.js has no router.state like React Router)
      sessionStorage.setItem('otp_email', result.email || email.trim());
      router.push('/otp');
    } else {
      setError(result.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        .auth-input {
          width: 100%; padding: 0.85rem 1.1rem;
          border: 1.5px solid #e5e5e5; border-radius: 10px;
          font-size: 0.95rem; color: #222; background: #fff;
          outline: none; transition: border-color 0.2s, box-shadow 0.2s;
        }
        .auth-input:focus { border-color: #ED0007; box-shadow: 0 0 0 3px rgba(237,0,7,0.08); }
        .auth-input::placeholder { color: #bbb; }
        .auth-btn {
          width: 100%; padding: 0.9rem; background: #ED0007; color: white;
          border: none; border-radius: 10px; font-size: 1rem; font-weight: 600;
          cursor: pointer; transition: background 0.2s, transform 0.1s;
          display: flex; align-items: center; justify-content: center; gap: 0.5rem;
        }
        .auth-btn:hover:not(:disabled) { background: #c50006; }
        .auth-btn:active:not(:disabled) { transform: scale(0.98); }
        .auth-btn:disabled { opacity: 0.65; cursor: not-allowed; }
      `}</style>

      <div style={{ minHeight: '100vh', backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
        <div style={{ backgroundColor: '#fff', borderRadius: '20px', boxShadow: '0 4px 32px rgba(0,0,0,0.10)', padding: '2.75rem 2.25rem', width: '100%', maxWidth: '480px' }}>

        {/* Logo */}
<div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
  <Image
    src="/img/Logo.png"
    alt="Zolvo Logo"
    width={150}
    height={100}
    style={{ objectFit: 'contain' }}
  />
</div>

<h1 style={{ textAlign: 'center', fontSize: '1.75rem', fontWeight: 800, color: '#111', marginBottom: '0.4rem', marginTop: 0 }}>
  Welcome!
</h1>
          <p style={{ textAlign: 'center', color: '#888', fontSize: '0.92rem', marginBottom: '2rem', marginTop: 0 }}>
            Enter your Email to get started.
          </p>

          <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9rem', color: '#222', marginBottom: '0.5rem' }}>
            Email
          </label>
          <input
            className="auth-input"
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            style={{ marginBottom: '0.6rem' }}
          />

          {error && (
            <p style={{ color: '#ED0007', fontSize: '0.82rem', margin: '0 0 0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#ED0007">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
              </svg>
              {error}
            </p>
          )}

          <button className="auth-btn" style={{ marginTop: '0.75rem', marginBottom: '1.5rem' }} onClick={handleSubmit} disabled={loading}>
            {loading
              ? <><span style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} /> Sending…</>
              : 'Login'
            }
          </button>

          {/* <p style={{ textAlign: 'center', fontSize: '0.87rem', color: '#888', margin: 0 }}>
            Don&apos;t have an account?{' '}
            <span onClick={() => router.push('/otp')} style={{ color: '#ED0007', fontWeight: 600, cursor: 'pointer' }}>
              Sign up
            </span>
          </p> */}

        </div>
      </div>
    </>
  );
}
