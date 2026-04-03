'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

// ─── Login Popup ──────────────────────────────────────────────────────────────
const LoginPopup = ({ open, onClose, onLogin }: { open: boolean; onClose: () => void; onLogin: () => void }) => {
  React.useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{ position:'fixed', inset:0, zIndex:99999, background:'rgba(0,0,0,0.52)', backdropFilter:'blur(5px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}>
      <div
        onClick={e => e.stopPropagation()}
        style={{ background:'white', borderRadius:'22px', padding:'clamp(1.5rem,5vw,2.5rem) clamp(1.25rem,5vw,2.25rem) clamp(1.25rem,4vw,2rem)', width:'100%', maxWidth:'400px', boxShadow:'0 28px 64px rgba(0,0,0,0.22)', textAlign:'center', position:'relative', animation:'popupIn 0.22s cubic-bezier(.22,1,.36,1)' }}>
        <style>{`@keyframes popupIn{from{opacity:0;transform:scale(0.92) translateY(12px)}to{opacity:1;transform:scale(1) translateY(0)}}`}</style>
        <button onClick={onClose} style={{ position:'absolute', top:'1rem', right:'1rem', background:'#f5f5f5', border:'none', borderRadius:'50%', width:'32px', height:'32px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#555', fontSize:'1.1rem', fontWeight:700 }}>×</button>
        <div style={{ width:'70px', height:'70px', borderRadius:'50%', background:'linear-gradient(135deg,#fff0f0,#ffd6d6)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1.25rem' }}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
        <h2 style={{ margin:'0 0 0.5rem', fontSize:'clamp(1.2rem,4vw,1.4rem)', fontWeight:800, color:'#1a1a1a' }}>Login Required</h2>
        <p style={{ margin:'0 0 1.75rem', color:'#777', fontSize:'clamp(0.85rem,3vw,0.95rem)', lineHeight:1.6 }}>Please log in to access this section and enjoy all our services.</p>
        <button
          onClick={onLogin}
          style={{ width:'100%', padding:'0.9rem', background:'#ED0007', color:'white', border:'none', borderRadius:'12px', fontSize:'1rem', fontWeight:700, cursor:'pointer' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#c90006'; }}
          onMouseLeave={e => { e.currentTarget.style.background = '#ED0007'; }}>
          Login
        </button>
      </div>
    </div>
  );
};

// ─── Footer ───────────────────────────────────────────────────────────────────
const Footer = () => {
  const [isResponsive,   setIsResponsive]   = React.useState(0);
  const [isLoggedIn,     setIsLoggedIn]     = React.useState(false);
  const [showLoginPopup, setShowLoginPopup] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    setIsResponsive(window.innerWidth);
    setIsLoggedIn(!!localStorage.getItem('auth_token'));
    const handleResize = () => setIsResponsive(window.innerWidth);
    window.addEventListener('resize', handleResize);
    // Re-sync auth on storage/focus changes
    const syncAuth = () => setIsLoggedIn(!!localStorage.getItem('auth_token'));
    window.addEventListener('storage', syncAuth);
    window.addEventListener('focus',   syncAuth);
    return () => {
      window.removeEventListener('resize',  handleResize);
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('focus',   syncAuth);
    };
  }, []);

  const isMobile      = isResponsive <= 768;
  const isSmallMobile = isResponsive <= 480;

  // ── Nav with auth guard ───────────────────────────────────────────────────
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string, requiresAuth = false, isExternal = false) => {
    e.preventDefault();
    if (requiresAuth && !isLoggedIn) { setShowLoginPopup(true); return; }
    if (isExternal) { window.open(path, '_blank', 'noopener,noreferrer'); return; }
    router.push(path);
  };

  const footerStyles: Record<string, React.CSSProperties> = {
    footer            : { backgroundColor:'#2A2A2A', color:'white', padding:'3rem 2rem 1rem', marginTop:'auto' },
    footerContainer   : { maxWidth:'1200px', margin:'0 auto' },
    footerContent     : { display:'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(250px, 1fr))', gap: isMobile ? '1.5rem' : '2rem', marginBottom:'2rem' },
    footerSection     : { display:'flex', flexDirection:'column', gap:'1rem' },
    footerLogo        : { width:'100px', height:'auto', marginBottom:'1rem', display:'flex', alignItems:'center', justifyContent:'flex-start' },
    footerSectionTitle: { fontSize: isSmallMobile ? '0.9rem' : '1rem', fontWeight:600, marginBottom:'0.5rem', color:'white' },
    footerSectionParagraph: { fontSize: isSmallMobile ? '0.85rem' : '0.9rem', color:'#bbb', lineHeight:'1.6', margin:0 },
    footerLink        : { color:'#bbb', textDecoration:'none', fontSize: isSmallMobile ? '0.85rem' : '0.9rem', transition:'color 0.3s ease', cursor:'pointer' },
    footerLinkStrong  : { color:'#bbb', textDecoration:'none', fontSize: isSmallMobile ? '0.85rem' : '0.9rem', transition:'color 0.3s ease', fontWeight:'bold', cursor:'pointer' },
    footerList        : { listStyle:'none', padding:0, margin:0 },
    footerListItem    : { marginBottom:'0.5rem' },
    footerSocials     : { display:'flex', gap: isSmallMobile ? '0.5rem' : '1rem', marginTop:'1rem' },
    footerSocialLink  : { display:'inline-flex', alignItems:'center', justifyContent:'center', width: isSmallMobile ? '30px' : '36px', height: isSmallMobile ? '30px' : '36px', backgroundColor:'#ED0007', borderRadius:'50%', color:'white', textDecoration:'none', fontSize: isSmallMobile ? '0.9rem' : '1.1rem', fontWeight:'bold', transition:'background-color 0.3s ease', cursor:'pointer' },
    footerDivider     : { borderTop:'1px solid #444', margin:'2rem 0' },
    footerBottom      : { display:'flex', justifyContent: isMobile ? 'flex-start' : 'space-between', alignItems: isMobile ? 'flex-start' : 'center', flexWrap:'wrap', gap:'1rem', paddingTop:'1rem', color:'#999', fontSize: isSmallMobile ? '0.75rem' : '0.85rem', flexDirection: isMobile ? 'column' : 'row' },
    footerBottomParagraph: { margin:0, fontSize: isSmallMobile ? '0.75rem' : '0.85rem' },
  };

  const InstagramIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM12 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm4.965-10.322a1.44 1.44 0 11.806-2.806 1.44 1.44 0 01-.806 2.806z"/>
    </svg>
  );

  const socialIcons = [
    { label: 'f',  href: 'https://facebook.com' },
    { label: '𝕏',  href: 'https://twitter.com'  },
    { label: 'in', href: 'https://linkedin.com' },
  ];

  // requiresAuth=true → show popup if not logged in
  // isExternal=true   → open in new tab
const quickLinks = [
  { label: 'Home',    path: '/',                     requiresAuth: false, isExternal: false },
  { label: 'History', path: '/service-request-list', requiresAuth: true,  isExternal: false },
  ...(isLoggedIn ? [{ label: 'My Profile', path: '/my-profile', requiresAuth: true, isExternal: false }] : []),
];

  const informationLinks = [
    { label: 'Help & Support', path: '/helpandsupport', requiresAuth: false, isExternal: false },
    { label: 'About Us',           path: 'http://18.188.82.54/zolvo/about-us',      requiresAuth: false, isExternal: true  },
    { label: 'Terms & Conditions', path: 'http://18.188.82.54/zolvo/terms-condition', requiresAuth: false, isExternal: true  },
  ];

  return (
    <>
      <footer style={footerStyles.footer}>
        <div style={footerStyles.footerContainer}>
          <div style={footerStyles.footerContent}>

            {/* Logo */}
            <div style={footerStyles.footerSection}>
              <div style={{ ...footerStyles.footerLogo, ...(isSmallMobile && { width:'70px' }) }}>
                <Image src="/img/footer-site-logo.png" alt="Zolvo Footer Logo" width={100} height={50} style={{ width:'100%', height:'auto', objectFit:'contain' }} />
              </div>
              <p style={footerStyles.footerSectionParagraph}>
                Aeream lon rigida, similique leo, comesque. Sed do elum duod un dol dunt.
              </p>
              <div style={footerStyles.footerSocials}>
                {socialIcons.map((s, i) => (
                  <a key={i} href={s.href} target="_blank" rel="noopener noreferrer" title={s.label} style={footerStyles.footerSocialLink}
                    onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#b80005'; }}
                    onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#ED0007'; }}>
                    {s.label}
                  </a>
                ))}
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" title="Instagram"
                  style={{ ...footerStyles.footerSocialLink, display:'inline-flex', alignItems:'center', justifyContent:'center' }}
                  onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#b80005'; }}
                  onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#ED0007'; }}>
                  <InstagramIcon />
                </a>
              </div>
            </div>

            {/* Links */}
            <div style={footerStyles.footerSection}>
              <h3 style={footerStyles.footerSectionTitle}>Links</h3>
              <ul style={footerStyles.footerList}>
                {quickLinks.map((link, i) => (
                  <li key={i} style={footerStyles.footerListItem}>
                    <a href={link.path}
                      onClick={e => handleNav(e, link.path, link.requiresAuth, link.isExternal)}
                      style={footerStyles.footerLink}
                      onMouseEnter={e => { e.currentTarget.style.color = '#ED0007'; }}
                      onMouseLeave={e => { e.currentTarget.style.color = '#bbb'; }}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Information */}
            <div style={footerStyles.footerSection}>
              <h3 style={footerStyles.footerSectionTitle}>Information</h3>
              <ul style={footerStyles.footerList}>
                {informationLinks.map((link, i) => (
                  <li key={i} style={footerStyles.footerListItem}>
                    <a href={link.path}
                      onClick={e => handleNav(e, link.path, link.requiresAuth, link.isExternal)}
                      style={footerStyles.footerLink}
                      onMouseEnter={e => { e.currentTarget.style.color = '#ED0007'; }}
                      onMouseLeave={e => { e.currentTarget.style.color = '#bbb'; }}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div style={footerStyles.footerSection}>
              <h3 style={footerStyles.footerSectionTitle}>Contact</h3>
              <p style={footerStyles.footerSectionParagraph}>
                <span style={{ fontWeight:'bold' }}>+91-9876543210</span>
              </p>
              <a href="mailto:example@gmail.com" style={footerStyles.footerLinkStrong}
                onMouseEnter={e => { e.currentTarget.style.color = '#ED0007'; }}
                onMouseLeave={e => { e.currentTarget.style.color = '#bbb'; }}>
                example@gmail.com
              </a>
            </div>

          </div>

          <div style={footerStyles.footerDivider} />

          <div style={footerStyles.footerBottom}>
            <p style={{ ...footerStyles.footerBottomParagraph, textAlign:'center', width:'100%' }}>
              &copy; 2025 Zolvo. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      <LoginPopup
        open={showLoginPopup}
        onClose={() => setShowLoginPopup(false)}
        onLogin={() => { setShowLoginPopup(false); router.push('/login'); }}
      />
    </>
  );
};

export default Footer;