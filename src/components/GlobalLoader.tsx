'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';

/**
 * GlobalLoader - Professional Design with Logo
 * - Shows a full-screen overlay with Zolvo logo
 * - Appears on every page refresh
 * - Fades out smoothly once the page is fully loaded
 */
export default function GlobalLoader() {
  const [show, setShow] = useState(true);
  const [fade, setFade] = useState(false);

  useEffect(() => {
    if (document.readyState === 'complete') {
      startFadeOut();
      return;
    }

    const onLoad = () => startFadeOut();
    window.addEventListener('load', onLoad);
    return () => window.removeEventListener('load', onLoad);
  }, []);

  const startFadeOut = () => {
    setTimeout(() => {
      setFade(true);
      setTimeout(() => setShow(false), 500);
    }, 800);
  };

  if (!show) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: fade ? 0 : 1,
        visibility: fade ? 'hidden' : 'visible',
        transition: 'opacity 0.5s ease-out, visibility 0.5s ease-out',
        overflow: 'hidden',
      }}
    >
      <style>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes spinReverse {
          from {
            transform: rotate(360deg);
          }
          to {
            transform: rotate(0deg);
          }
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.6;
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-15px);
          }
        }

        @keyframes slideInDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .loader-container {
          animation: float 3s ease-in-out infinite;
          position: relative;
          z-index: 10;
        }

        .spinner-outer {
          animation: spin 2.5s linear infinite;
        }

        .spinner-inner {
          animation: spinReverse 3.5s linear infinite;
        }

        .logo-wrapper {
          animation: slideInDown 0.8s ease-out 0.1s both;
        }

        .loader-text {
          animation: slideInDown 0.8s ease-out 0.3s both;
        }

        .loader-subtext {
          animation: slideInUp 0.8s ease-out 0.5s both;
        }

        .dot {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: #ED0007;
          margin: 0 4px;
          animation: pulse 1.4s ease-in-out infinite;
        }

        .dot:nth-child(2) {
          animation-delay: 0.2s;
        }

        .dot:nth-child(3) {
          animation-delay: 0.4s;
        }

        .progress-bar {
          animation: slideInUp 0.8s ease-out 0.7s both;
        }
      `}</style>

      {/* Main Container */}
      <div
        className="loader-container"
        style={{
          textAlign: 'center',
        }}
      >
        {/* Logo with Spinner Background - DECREASED SIZE */}
        <div style={{ position: 'relative', width: 140, height: 140, margin: '0 auto 2rem' }}>
          {/* Outer Ring */}
          <svg
            className="spinner-outer"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
            }}
            viewBox="0 0 120 120"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="60"
              cy="60"
              r="55"
              fill="none"
              stroke="#ED0007"
              strokeWidth="2"
              opacity="0.15"
            />
            <circle
              cx="60"
              cy="60"
              r="55"
              fill="none"
              stroke="#ED0007"
              strokeWidth="3"
              strokeDasharray="172"
              strokeDashoffset="43"
              strokeLinecap="round"
            />
          </svg>

          {/* Inner Ring */}
          <svg
            className="spinner-inner"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
            }}
            viewBox="0 0 120 120"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="60"
              cy="60"
              r="40"
              fill="none"
              stroke="#ED0007"
              strokeWidth="2"
              opacity="0.3"
              strokeDasharray="130"
              strokeDashoffset="32"
              strokeLinecap="round"
            />
          </svg>

          {/* Logo - DECREASED SIZE */}
          <div
            className="logo-wrapper"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Image
              src="/img/Logo.png"
              alt="Zolvo Logo"
              width={60}
              height={60}
              priority
              style={{
                objectFit: 'contain',
                width: '60px',
                height: '60px',
              }}
            />
          </div>
        </div>

        {/* Loading Status Text */}
        <p
          className="loader-subtext"
          style={{
            margin: '0 0 1.5rem 0',
            fontSize: '0.9rem',
            fontWeight: '600',
            color: '#666666',
            letterSpacing: '1.5px',
          }}
        >
          LOADING
          <span className="dot"></span>
          <span className="dot"></span>
          <span className="dot"></span>
        </p>

        {/* Progress Bar */}
        <div
          className="progress-bar"
          style={{
            width: '180px',
            height: '3px',
            background: '#f0f0f0',
            borderRadius: '3px',
            margin: '0 auto 1.5rem',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              background: 'linear-gradient(90deg, transparent, #ED0007, transparent)',
              borderRadius: '3px',
              animation: 'slideInDown 1.5s ease-in-out infinite',
              width: '40%',
            }}
          ></div>
        </div>

        {/* Subtitle */}
        <p
          className="loader-subtext"
          style={{
            margin: 0,
            fontSize: '0.8rem',
            color: '#999999',
            fontStyle: 'italic',
            letterSpacing: '0.5px',
          }}
        >
          Preparing your experience...
        </p>
      </div>
    </div>
  );
}