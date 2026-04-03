'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { languageListApi, languageDataApi } from '@/services/authService';
import type { LanguageItem } from '@/services/models/authModel';

export default function LanguageUpdatePage() {
  const router = useRouter();
  const [languages, setLanguages] = useState<LanguageItem[]>([]);
  const [selectedLanguageId, setSelectedLanguageId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch available languages on mount
// Fetch available languages on mount
useEffect(() => {
  fetchLanguages();
}, []);

const fetchLanguages = async () => {
  setLoading(true);
  setError('');
  try {
    const result = await languageListApi();

    if (result.isSuccess && result.languages.length > 0) {
      setLanguages(result.languages);

      // Check if this is a fresh new-user flow (no language_data set yet)
      // If language_data exists it means the user already completed language setup before
      // For new users coming from update-profile, language_data won't exist yet
      const hasExistingLanguageData = localStorage.getItem('language_data');
      const savedId = hasExistingLanguageData
        ? localStorage.getItem('selected_language_id')
        : null;

      if (savedId) {
        const parsedId = parseInt(savedId);
        const exists = result.languages.some(lang => lang.id === parsedId);
        setSelectedLanguageId(exists ? parsedId : result.languages[0].id);
      } else {
        // No prior language set — default to first in list, no auto-selection
        setSelectedLanguageId(result.languages[0].id);
      }
    } else {
      setError(result.message || 'Failed to fetch languages');
    }
  } catch (err) {
    setError('Error fetching languages. Please try again.');
    console.error('Fetch error:', err);
  } finally {
    setLoading(false);
  }
};

  const handleLanguageSelect = (languageId: number) => {
    setSelectedLanguageId(languageId);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async () => {
    if (!selectedLanguageId) {
      setError('Please select a language');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      // Fetch language data from API (only sends lang_id)
      const result = await languageDataApi(selectedLanguageId);

      if (result.isSuccess && result.data) {
        // Save language preference to localStorage
        localStorage.setItem('selected_language_id', selectedLanguageId.toString());
        localStorage.setItem('language_data', JSON.stringify(result.data));
        
        // Get the selected language object
        const selectedLang = languages.find(lang => lang.id === selectedLanguageId);
        if (selectedLang) {
          localStorage.setItem('selected_language_code', selectedLang.code);
          localStorage.setItem('selected_language_name', selectedLang.language);
        }

        setSuccess('Language updated successfully!');
        
        // Redirect after 1.5 seconds
        setTimeout(() => {
          router.push('/');
        }, 1500);
      } else {
        setError(result.message || 'Failed to update language');
      }
    } catch (err) {
      setError('Error updating language. Please try again.');
      console.error('Submit error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .language-btn {
          padding: 0.75rem 1.5rem;
          background: #fff;
          border: 2px solid #e5e5e5;
          border-radius: 10px;
          cursor: pointer;
          font-size: 0.95rem;
          font-weight: 500;
          color: #666;
          transition: all 0.3s ease;
          min-width: 150px;
        }

        .language-btn:hover {
          border-color: #ED0007;
          color: #333;
        }

        .language-btn.selected {
          background: #ED0007;
          color: white;
          border-color: #ED0007;
          box-shadow: 0 4px 12px rgba(237, 0, 7, 0.2);
        }

        .submit-btn {
          width: 100%;
          padding: 0.9rem;
          background: #ED0007;
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s, transform 0.1s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .submit-btn:hover:not(:disabled) {
          background: #c50006;
        }

        .submit-btn:active:not(:disabled) {
          transform: scale(0.98);
        }

        .submit-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.4);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          display: inline-block;
        }

        .error-msg {
          color: #ED0007;
          font-size: 0.82rem;
          text-align: center;
          margin: 0.75rem 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.3rem;
        }

        .success-msg {
          color: #16a34a;
          font-size: 0.82rem;
          text-align: center;
          margin: 0.75rem 0;
        }

        .language-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }

        @media (max-width: 480px) {
          .language-grid {
            grid-template-columns: 1fr;
          }

          .language-btn {
            width: 100%;
          }
        }

        .loading-skeleton {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }

        .skeleton-btn {
          height: 44px;
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: 10px;
        }

        @keyframes loading {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>

      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
        }}
      >
        <div
          style={{
            backgroundColor: '#fff',
            borderRadius: '20px',
            boxShadow: '0 4px 32px rgba(0,0,0,0.10)',
            padding: '2.75rem 2.25rem',
            width: '100%',
            maxWidth: '480px',
          }}
        >
          <h1
            style={{
              textAlign: 'center',
              fontSize: '1.6rem',
              fontWeight: 800,
              color: '#111',
              marginBottom: '0.5rem',
              marginTop: 0,
            }}
          >
            Select Language
          </h1>

          <p
            style={{
              textAlign: 'center',
              color: '#888',
              fontSize: '0.9rem',
              marginBottom: '2rem',
              marginTop: '0.5rem',
              lineHeight: 1.5,
            }}
          >
            Choose your preferred language for the application
          </p>

          {/* Error Message */}
          {error && (
            <div className="error-msg">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#ED0007">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
              </svg>
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && <p className="success-msg">{success}</p>}

          {/* Language Selection */}
          {loading ? (
            <div className="loading-skeleton">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton-btn" />
              ))}
            </div>
          ) : languages.length === 0 ? (
            <p
              style={{
                textAlign: 'center',
                color: '#aaa',
                fontSize: '0.9rem',
                padding: '2rem 0',
              }}
            >
              No languages available
            </p>
          ) : (
            <div className="language-grid">
              {languages.map((lang) => (
                <button
                  key={lang.id}
                  className={`language-btn${selectedLanguageId === lang.id ? ' selected' : ''}`}
                  onClick={() => handleLanguageSelect(lang.id)}
                  disabled={submitting}
                >
                  {lang.language}
                </button>
              ))}
            </div>
          )}

          {/* Submit Button */}
          <button
            className="submit-btn"
            onClick={handleSubmit}
            disabled={submitting || loading || !selectedLanguageId}
            style={{ marginTop: '1.5rem' }}
          >
            {submitting ? (
              <>
                <span className="spinner" />
                Updating...
              </>
            ) : (
              'Submit'
            )}
          </button>
        </div>
      </div>
    </>
  );
}