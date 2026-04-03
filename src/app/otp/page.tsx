'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { verifyOtpApi, resendOtpApi } from '@/services/authService';

export default function OtpPage() {
  const router = useRouter();

  const [email, setEmail]                 = React.useState('');
  const [otp, setOtp]                     = React.useState(['', '', '', '']);
  const [loading, setLoading]             = React.useState(false);
  const [error, setError]                 = React.useState('');
  const [resendLoading, setResendLoading] = React.useState(false);
  const [resendMsg, setResendMsg]         = React.useState('');
  const [timer, setTimer]                 = React.useState(50);
  const inputRefs = React.useRef<(HTMLInputElement | null)[]>([]);
  const submitButtonRef = React.useRef<HTMLButtonElement | null>(null);

  // Read email from sessionStorage (set by login page)
  React.useEffect(() => {
    const stored = sessionStorage.getItem('otp_email') ?? '';
    if (!stored) { router.replace('/login'); return; }
    setEmail(stored);
    inputRefs.current[0]?.focus();
  }, [router]);

  // Countdown timer
  React.useEffect(() => {
    if (timer === 0) return;
    const t = setTimeout(() => setTimer((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [timer]);

  const formatTimer = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const updated = [...otp];
    updated[index] = value;
    setOtp(updated);
    setError('');

    // If all 4 digits are filled, focus submit button
    if (updated.every(digit => digit !== '')) {
      submitButtonRef.current?.focus();
    } else if (value && index < 3) {
      // Otherwise, move to next input
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pasted.length === 4) {
      setOtp(pasted.split(''));
      // Focus submit button after paste
      setTimeout(() => submitButtonRef.current?.focus(), 0);
    }
    e.preventDefault();
  };

  const handleSubmit = async () => {
    const code = otp.join('');
    if (code.length < 4) { setError('Please enter the 4-digit OTP.'); return; }

    setLoading(true);
    const result = await verifyOtpApi(email, code);
    setLoading(false);

    if (result.isSuccess) {
      result.saveToStorage();

      if (result.isNewUser) {
        sessionStorage.setItem('profile_email',  result.user.email || email);
        sessionStorage.setItem('profile_mobile', result.user.mobile);
        router.push('/update-profile');
      } else {
        sessionStorage.removeItem('otp_email');
        router.push('/');
      }
    } else {
      setError(result.message || 'Invalid OTP. Please try again.');
    }
  };

  const handleResend = async () => {
    setResendLoading(true);
    setResendMsg('');
    const result = await resendOtpApi(email);
    setResendLoading(false);
    if (result.isSuccess) {
      setOtp(['', '', '', '']);
      setError('');
      setTimer(50);
      setResendMsg('OTP resent successfully!');
      inputRefs.current[0]?.focus();
    } else {
      setError(result.message || 'Failed to resend OTP.');
    }
  };

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        .otp-box {
          width: 64px; height: 64px;
          text-align: center; font-size: 1.6rem; font-weight: 700;
          border: 1.5px solid #e5e5e5; border-radius: 10px;
          outline: none; color: #111; background: #fff;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .otp-box:focus  { border-color: #ED0007; box-shadow: 0 0 0 3px rgba(237,0,7,0.08); }
        .otp-box.filled { border-color: #ED0007; }
        .auth-btn {
          width: 100%; padding: 0.9rem; background: #ED0007; color: white;
          border: none; border-radius: 10px; font-size: 1rem; font-weight: 600;
          cursor: pointer; transition: background 0.2s, transform 0.1s;
          display: flex; align-items: center; justify-content: center; gap: 0.5rem;
        }
        .auth-btn:hover:not(:disabled) { background: #c50006; }
        .auth-btn:active:not(:disabled) { transform: scale(0.98); }
        .auth-btn:disabled { opacity: 0.65; cursor: not-allowed; }
        .auth-btn:focus {
          outline: 2px solid #ED0007;
          outline-offset: 2px;
        }
      `}</style>

      <div style={{ minHeight: '100vh', backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
        <div style={{ backgroundColor: '#fff', borderRadius: '20px', boxShadow: '0 4px 32px rgba(0,0,0,0.10)', padding: '2.75rem 2.25rem', width: '100%', maxWidth: '480px' }}>

          <h1 style={{ textAlign: 'center', fontSize: '1.6rem', fontWeight: 800, color: '#111', marginBottom: '0.5rem', marginTop: 0 }}>
            OTP Verification
          </h1>
          <p style={{ textAlign: 'center', color: '#888', fontSize: '0.9rem', marginBottom: '2rem', marginTop: 0, lineHeight: 1.5 }}>
            An Authentication code has been sent to{' '}
            <span style={{ color: '#ED0007', fontWeight: 600 }}>{email}</span>
          </p>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', marginBottom: '0.75rem' }} onPaste={handlePaste}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                className={`otp-box${digit ? ' filled' : ''}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
              />
            ))}
          </div>

          {error && (
            <p style={{ color: '#ED0007', fontSize: '0.82rem', textAlign: 'center', margin: '0 0 0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#ED0007">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
              </svg>
              {error}
            </p>
          )}
          {resendMsg && (
            <p style={{ color: '#16a34a', fontSize: '0.82rem', textAlign: 'center', margin: '0 0 0.75rem' }}>{resendMsg}</p>
          )}

          <button 
            ref={submitButtonRef}
            className="auth-btn" 
            style={{ marginTop: '1rem', marginBottom: '1.25rem' }} 
            onClick={handleSubmit} 
            disabled={loading}
          >
            {loading
              ? <><span style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} /> Verifying…</>
              : 'Submit'
            }
          </button>

          <p style={{ textAlign: 'center', fontSize: '0.85rem', color: '#888', margin: 0 }}>
            {timer > 0 ? (
              <>Code Sent. Resend Code in <span style={{ color: '#ED0007', fontWeight: 600 }}>{formatTimer(timer)}</span></>
            ) : (
              <>
                Didn&apos;t receive it?{' '}
                <button
                  onClick={handleResend}
                  disabled={resendLoading}
                  style={{ color: '#ED0007', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', padding: 0 }}
                >
                  {resendLoading ? 'Sending…' : 'Resend Code'}
                </button>
              </>
            )}
          </p>

        </div>
      </div>
    </>
  );
}