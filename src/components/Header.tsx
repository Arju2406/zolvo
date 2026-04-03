'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { logoutApi } from '@/services/authService';
import { notificationListApi } from '@/services/homepageService';
import { searchPopularServicesService } from '@/services/searchService';
import { AddressItem, LogoutResponseModel } from '@/services/models/authModel';
import type { NotificationItem } from '@/services/models/homepageModel';
import type { PopularServiceItem } from '@/services/models/serviceModel';
import {
  addressListApi,
} from '@/services/authService';
import { log } from 'console';
// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  *, *::before, *::after { box-sizing: border-box; }

  @keyframes spin       { to { transform: rotate(360deg); } }
  @keyframes menuFadeIn { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
  @keyframes notifSk    { to { background-position: -200% 0; } }
  @keyframes srchFadeIn { from{opacity:0;transform:translateY(-4px)} to{opacity:1;transform:translateY(0)} }
  @keyframes slideDown  { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes popupIn    { from{opacity:0;transform:scale(0.92) translateY(12px)} to{opacity:1;transform:scale(1) translateY(0)} }

  input::placeholder { color: #999; }

  .zv-header {
    background: #ED0007; color: white; height: 70px;
    display: flex; align-items: center;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    position: sticky; top: 0; z-index: 100;
  }
  .zv-logo {
    position: absolute; top: 0; left: 0;
    width: 120px; height: 70px;
    display: flex; align-items: center; justify-content: center;
    background: white; border-radius: 0 0 6px 0;
    padding: 4px; z-index: 200;
    transition: width 0.2s, height 0.2s; flex-shrink: 0;
  }
  .zv-mid {
    width: 100%; max-width: 1200px; margin: 0 auto;
    display: flex; align-items: center; justify-content: center;
    padding-left: 136px; padding-right: 276px;
    gap: 3.5rem; box-sizing: border-box;
  }
  .zv-nav { display: flex; gap: 3.5rem; align-items: center; flex-shrink: 0; }
  .zv-nav a, .zv-nav-btn {
    color: white; text-decoration: none; font-weight: 500; font-size: 0.95rem;
    cursor: pointer; background: none; border: none; padding: 0;
    transition: opacity 0.2s; white-space: nowrap;
  }
  .zv-nav a:hover, .zv-nav-btn:hover { opacity: 0.75; }

  .zv-search-wrap { position: relative; width: 320px; }
  .zv-search-form {
    display: flex; align-items: center; background: white;
    border-radius: 8px; overflow: visible; height: 42px;
    position: relative; z-index: 200;
  }
  .zv-search-form.open { border-radius: 8px 8px 0 0; }
  .zv-search-input {
    flex: 1; padding: 0 1rem; border: none; font-size: 0.9rem;
    background: white; color: #333; outline: none; height: 100%;
    min-width: 0; border-radius: 8px 0 0 8px;
  }
  .zv-search-input.open-left { border-radius: 8px 0 0 0; }
  .zv-search-btn {
    padding: 0 0.85rem; background: #000000; height: 100%;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; flex-shrink: 0; border: none; border-radius: 0 8px 8px 0;
  }
  .zv-search-btn.open-right { border-radius: 0 8px 0 0; }

  .zv-srch-drop {
    position: absolute; top: 42px; left: 0; right: 0;
    background: #f7f7f7; border-radius: 0 0 10px 10px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.13);
    border: 1px solid #f0f0f0; border-top: none;
    overflow: hidden; z-index: 9999; max-height: 320px;
    overflow-y: auto; animation: srchFadeIn 0.15s ease;
  }
  .zv-srch-item {
    display: flex; align-items: center; gap: 10px; width: 100%;
    padding: 0.65rem 0.9rem; border: none; border-bottom: 1px solid #ebebeb;
    background: #f7f7f7; cursor: pointer; text-align: left; transition: background 0.12s;
  }
  .zv-srch-item:last-child { border-bottom: none; }
  .zv-srch-item:hover, .zv-srch-item.active { background: #eeeeee; }

  .zv-right {
    position: absolute; top: 50%; right: 20px; transform: translateY(-50%);
    display: flex; align-items: center; gap: 8px; z-index: 150;
  }
  .zv-loc-pill {
    display: flex; align-items: center; gap: 5px;
    padding: 0.35rem 0.65rem;
    background: rgba(255,255,255,0.18); border: 1.5px solid rgba(255,255,255,0.4);
    border-radius: 20px; cursor: pointer; width: 200px; overflow: hidden;
    flex-shrink: 0; transition: background 0.2s;
  }
  .zv-loc-pill:hover { background: rgba(255,255,255,0.28); }
  .zv-loc-text {
    display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    font-size: 0.75rem; font-weight: 600; color: white; flex: 1;
  }
  .zv-icon-btn {
    display: flex; align-items: center; justify-content: center;
    width: 40px; height: 40px; border-radius: 50%;
    background: rgba(255,255,255,0.15); border: 1.5px solid rgba(255,255,255,0.35);
    cursor: pointer; position: relative; flex-shrink: 0; transition: background 0.2s; padding: 0;
  }
  .zv-icon-btn:hover { background: rgba(255,255,255,0.28); }
  .zv-badge {
    position: absolute; top: -4px; right: -4px;
    background: #FFD700; color: #ED0007; border-radius: 50%;
    min-width: 18px; height: 18px; display: flex; align-items: center; justify-content: center;
    font-size: 0.65rem; font-weight: 800; border: 2px solid #ED0007; padding: 0 2px; line-height: 1;
  }
  .zv-drop {
    position: absolute; top: calc(100% + 10px); right: 0;
    min-width: 170px; background: white; border-radius: 12px;
    box-shadow: 0 8px 28px rgba(0,0,0,0.14); border: 1px solid #f0f0f0;
    overflow: hidden; animation: menuFadeIn 0.16s ease; z-index: 9999;
  }
  .zv-notif-drop {
    position: absolute; top: calc(100% + 10px); right: 0;
    width: 340px; background: white; border-radius: 14px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.16); border: 1px solid #f0f0f0;
    overflow: hidden; animation: menuFadeIn 0.16s ease; z-index: 9999;
  }
  .zv-menu-item {
    display: flex; align-items: center; gap: 10px; width: 100%;
    padding: 0.7rem 1.1rem; border: none; background: none; cursor: pointer;
    font-size: 0.88rem; font-weight: 500; color: #222;
    text-align: left; transition: background 0.13s; white-space: nowrap;
  }
  .zv-menu-item:hover { background: #f5f5f5; }
  .zv-menu-item.danger { color: #ED0007; }
  .zv-menu-item.danger:hover { background: #fff5f5; }
  .zv-divider { height: 1px; background: #f0f0f0; }
  .zv-notif-item:hover { background: #f9f9f9 !important; }
  .zv-sk {
    background: linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%);
    background-size: 200% 100%; animation: notifSk 1.4s infinite; border-radius: 4px;
  }

  .zv-hamburger {
    display: none; flex-direction: column; justify-content: center; align-items: center; gap: 5px;
    width: 38px; height: 38px; background: rgba(255,255,255,0.15);
    border: 1.5px solid rgba(255,255,255,0.3); border-radius: 8px;
    cursor: pointer; flex-shrink: 0; transition: background 0.18s;
  }
  .zv-hamburger:hover { background: rgba(255,255,255,0.28); }
  .zv-bar { width: 18px; height: 2px; background: white; border-radius: 2px; }
  .zv-bar.mid { width: 13px; }

  .zv-overlay {
    display: none; position: fixed; inset: 0; top: 56px;
    background: rgba(0,0,0,0.45); z-index: 999;
  }
  .zv-overlay.open { display: block; }
  .zv-drawer {
    position: fixed; top: 56px; left: 0; right: 0; background: white;
    z-index: 1000; max-height: calc(100vh - 56px);
    overflow-y: auto; overflow-x: hidden;
    box-shadow: 0 6px 24px rgba(0,0,0,0.18);
    animation: slideDown 0.2s ease; width: 100%;
  }
  .zv-drawer-search { background: #ED0007; padding: 12px 16px; width: 100%; }
  .zv-drawer-link {
    display: flex; align-items: center; gap: 14px; width: 100%;
    padding: 1rem 1.25rem; background: none; border: none;
    border-bottom: 1px solid #f2f2f2; color: #1a1a1a;
    font-size: 0.95rem; font-weight: 600; text-decoration: none;
    cursor: pointer; text-align: left; transition: background 0.12s;
  }
  .zv-drawer-link:hover { background: #fafafa; }
  .zv-drawer-footer { padding: 16px; border-top: 1px solid #f0f0f0; }
  .zv-drawer-footer-btn {
    display: flex; align-items: center; justify-content: center; gap: 8px;
    width: 100%; padding: 0.9rem; border-radius: 10px;
    font-size: 0.93rem; font-weight: 700; cursor: pointer; border: none;
  }
  .zv-drawer-footer-btn.logout { background: #fff5f5; color: #ED0007; border: 1.5px solid #fecaca; }
  .zv-drawer-footer-btn.login  { background: #ED0007; color: white; }

  @media (max-width: 768px) {
    .zv-header    { height: 56px; }
    .zv-logo      { width: 80px; height: 56px; }
    .zv-mid       { display: none; }
    .zv-right     { right: 12px; gap: 6px; }
    .zv-loc-pill  { display: none; }
    .zv-hamburger { display: flex; }
    .zv-icon-btn  { width: 36px; height: 36px; }
    .zv-notif-drop{ width: calc(100vw - 24px); right: -8px; }
  }
  @media (min-width: 769px) and (max-width: 1024px) {
    .zv-logo        { width: 100px; height: 60px; }
    .zv-mid         { padding-left: 116px; padding-right: 220px; gap: 2rem; }
    .zv-nav         { gap: 1.5rem; }
    .zv-search-wrap { width: 220px; }
    .zv-loc-pill    { width: 140px; }
    .zv-right       { right: 16px; }
  }
`;

// ─── Login Popup ──────────────────────────────────────────────────────────────
const LoginPopup = ({ open, onClose, onLogin }: { open: boolean; onClose: () => void; onLogin: () => void }) => {
  React.useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);
  React.useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 99999, background: 'rgba(0,0,0,0.52)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: '22px', padding: 'clamp(1.5rem,5vw,2.5rem) clamp(1.25rem,5vw,2.25rem) clamp(1.25rem,4vw,2rem)', width: '100%', maxWidth: '400px', boxShadow: '0 28px 64px rgba(0,0,0,0.22)', textAlign: 'center', position: 'relative', animation: 'popupIn 0.22s cubic-bezier(.22,1,.36,1)' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: '#f5f5f5', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555', fontSize: '1.1rem', fontWeight: 700 }}>×</button>
        <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'linear-gradient(135deg,#fff0f0,#ffd6d6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
        </div>
        <h2 style={{ margin: '0 0 0.5rem', fontSize: 'clamp(1.2rem,4vw,1.4rem)', fontWeight: 800, color: '#1a1a1a' }}>Login Required</h2>
        <p style={{ margin: '0 0 1.75rem', color: '#777', fontSize: 'clamp(0.85rem,3vw,0.95rem)', lineHeight: 1.6 }}>Please log in to access this section and enjoy all our services.</p>
        <button onClick={onLogin} style={{ width: '100%', padding: '0.9rem', background: '#ED0007', color: 'white', border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: 700, cursor: 'pointer' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#c90006'; }}
          onMouseLeave={e => { e.currentTarget.style.background = '#ED0007'; }}>Login</button>
      </div>
    </div>
  );
};

// ─── Mini Stars ───────────────────────────────────────────────────────────────
const MiniStars = ({ rating }: { rating: number }) => (
  <span style={{ display: 'inline-flex', gap: '1px' }}>
    {[1, 2, 3, 4, 5].map(i => (
      <svg key={i} width="10" height="10" viewBox="0 0 24 24" fill={i <= Math.round(rating) ? '#f59e0b' : '#e5e5e5'} stroke="none">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ))}
  </span>
);

// ─── Spinner ─────────────────────────────────────────────────────────────────
const Spin = ({ size = 14, color = 'white' }: { size?: number; color?: string }) => (
  <span style={{ width: size, height: size, border: `2px solid ${color}40`, borderTopColor: color, borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite', flexShrink: 0 }} />
);

// ─── Header ───────────────────────────────────────────────────────────────────
const Header = () => {
  const router = useRouter();

  const [addresses, setAddresses] = React.useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = React.useState<any | null>(null);
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [logoutLoading, setLogoutLoading] = React.useState(false);
  const [locationLabel, setLocationLabel] = React.useState('');
  const [showUserMenu, setShowUserMenu] = React.useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = React.useState(false);
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([]);
  const [notifLoading, setNotifLoading] = React.useState(false);
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [showLoginPopup, setShowLoginPopup] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  // ── Search state — same names as working reference ────────────────────────
  const [searchVal, setSearchVal] = React.useState('');
  const [searchResults, setSearchResults] = React.useState<PopularServiceItem[]>([]);
  const [searchLoading, setSearchLoading] = React.useState(false);
  const [showDropdown, setShowDropdown] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(-1);

  const menuRef = React.useRef<HTMLDivElement>(null);
  const notifRef = React.useRef<HTMLDivElement>(null);
  const searchRef = React.useRef<HTMLDivElement>(null);
  const mobSrchRef = React.useRef<HTMLDivElement>(null);
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const [defaultId, setDefaultId] = React.useState<number | null>(null);


  // ── Fetch addresses ───────────────────────────────────────────────────────
  useEffect(() => {
    const userId = localStorage.getItem('user_id') ?? '';
    const user = JSON.parse(localStorage.getItem('user') ?? '{}');
    const newUser = (user?.step ?? 0) === 0;

    if (!userId || newUser) return;

    addressListApi(userId)
      .then(res => {
        if (res?.status === 1) {
          const add = res.addresses ?? [];

          setAddresses(add); // full list
          // ✅ filter default address
          const defaultAddresses = add.filter(
            (a) => a.isDefault === true
          );

          // ✅ pick first default OR fallback
          const selected = defaultAddresses[0] || add[0] || null;

          setSelectedAddress(selected);
        }
      })
      .catch(err => {
        console.error('Address fetch error:', err);
      });
  }, []);

  // ── Outside click ─────────────────────────────────────────────────────────
  React.useEffect(() => {
    const h = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowUserMenu(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifDropdown(false);
      const inDesk = searchRef.current?.contains(e.target as Node);
      const inMob = mobSrchRef.current?.contains(e.target as Node);
      if (!inDesk && !inMob) setShowDropdown(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  // ── Sync auth ─────────────────────────────────────────────────────────────
  const fetchNotifications = React.useCallback(async (userId: string) => {
    if (!userId) return;
    setNotifLoading(true);
    const res = await notificationListApi(userId);
    if (res.isSuccess) { setNotifications(res.notifications); setUnreadCount(res.unreadCount); }
    setNotifLoading(false);
  }, []);

  const syncFromStorage = React.useCallback(() => {
    const loggedIn = !!localStorage.getItem('auth_token');
    setIsLoggedIn(loggedIn);
    if (loggedIn) fetchNotifications(localStorage.getItem('user_id') ?? '');
    else { setUnreadCount(0); setNotifications([]); }
    try {
      const user = JSON.parse(localStorage.getItem('user') ?? '{}');
      // Prefer defaultAddress fields (written by SelectLocationPage / persistDefault),
      // fall back to top-level fields (written by login/update-profile API response).
      const da = user?.defaultAddress ?? {};
      const location = da?.location || user?.location || '';
      const landmark = da?.landmark || user?.landmark || '';
      const doorNo = da?.doorNo || user?.doorNo || da?.door_no || user?.door_no || '';
      const zipCode = da?.zipCode || user?.zipCode || da?.zip_code || user?.zip_code || '';
      const rawType = da?.addressType || user?.addressType || da?.address_type || user?.address_type || '';
      if (location) {
        // Map numeric IDs AND string keys to human labels
        const MAP: Record<string, string> = {
          '1': 'Home', '2': 'Office', '3': 'Others', '4': 'Others',
          'home': 'Home', 'office': 'Office', 'others': 'Others',
        };
        const typeNorm = String(rawType).trim().toLowerCase();
        const typePart = rawType
          ? (MAP[String(rawType).trim()] ?? MAP[typeNorm] ?? (String(rawType).charAt(0).toUpperCase() + String(rawType).slice(1).toLowerCase()))
          : '';
        const rawDoor = doorNo.toString().replace(/^\d+\.\s*/, '').trim();
        setLocationLabel([typePart, rawDoor, location, landmark, zipCode].filter(v => v && String(v).trim() !== '').join(' • '));
      } else setLocationLabel('');
    } catch { setLocationLabel(''); }
  }, [fetchNotifications]);

  React.useEffect(() => {
    syncFromStorage();
    window.addEventListener('storage', syncFromStorage);
    window.addEventListener('focus', syncFromStorage);
    return () => { window.removeEventListener('storage', syncFromStorage); window.removeEventListener('focus', syncFromStorage); };
  }, [syncFromStorage]);

  // ── Search — EXACT logic from working reference (no modifications) ─────────
  const runSearch = React.useCallback(async (query: string) => {
    const userId = localStorage.getItem('user_id') ?? '';
    setSearchLoading(true);
    const res = await searchPopularServicesService({ userId, pageNo: 0, search: query });
    setSearchResults(res.isSuccess ? res.services : []);
    setSearchLoading(false);
    setShowDropdown(true);
    setActiveIndex(-1);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchVal(val);
    setActiveIndex(-1);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (val.trim().length === 0) { setSearchResults([]); setShowDropdown(false); return; }
    debounceRef.current = setTimeout(() => runSearch(val.trim()), 300);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown || searchResults.length === 0) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex(i => Math.min(i + 1, searchResults.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex(i => Math.max(i - 1, -1)); }
    else if (e.key === 'Enter' && activeIndex >= 0) { e.preventDefault(); handleSelectResult(searchResults[activeIndex]); }
    else if (e.key === 'Escape') setShowDropdown(false);
  };

  const handleSelectResult = (item: PopularServiceItem) => {
    setSearchVal(item.categoryName);
    setShowDropdown(false);
    setMobileOpen(false);
    router.push(`/booking-page?category=${item.categoryId}&name=${encodeURIComponent(item.categoryName)}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) { setShowLoginPopup(true); return; }
    setShowDropdown(false);
    if (searchVal.trim()) {
      if (activeIndex >= 0 && searchResults[activeIndex]) { handleSelectResult(searchResults[activeIndex]); return; }
      if (searchResults.length === 1) { handleSelectResult(searchResults[0]); return; }
      router.push(`/booking-page?name=${encodeURIComponent(searchVal.trim())}`);
    }
  };

  const handleSearchFocus = () => {
    if (!isLoggedIn) { setShowLoginPopup(true); return; }
    if (searchVal.trim().length > 0 && searchResults.length > 0) setShowDropdown(true);
  };

  // ── Auth helpers ──────────────────────────────────────────────────────────
  const requireAuth = (cb: () => void) => { if (isLoggedIn) cb(); else setShowLoginPopup(true); };

  const handleBellClick = () => {
    if (!isLoggedIn) { setShowLoginPopup(true); return; }
    const next = !showNotifDropdown;
    setShowNotifDropdown(next); setShowUserMenu(false);
    if (next) fetchNotifications(localStorage.getItem('user_id') ?? '');
  };

  const handleLogout = async () => {
    setShowUserMenu(false); setMobileOpen(false);
    setLogoutLoading(true);
    await logoutApi(localStorage.getItem('user_id') ?? '');
    setLogoutLoading(false);
    LogoutResponseModel.clearStorage();
    setIsLoggedIn(false); setLocationLabel(''); setUnreadCount(0); setNotifications([]);
    router.push('/login');
  };

  const formatTime = (dateStr: string) => {
    try {
      const d = new Date(dateStr); const now = new Date();
      const diffMin = Math.floor((now.getTime() - d.getTime()) / 60000);
      if (diffMin < 1) return 'Just now';
      if (diffMin < 60) return `${diffMin}m ago`;
      const diffHr = Math.floor(diffMin / 60);
      if (diffHr < 24) return `${diffHr}h ago`;
      const diffDy = Math.floor(diffHr / 24);
      if (diffDy < 7) return `${diffDy}d ago`;
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    } catch { return ''; }
  };

  const isOpen = showDropdown && (searchResults.length > 0 || searchLoading);

  // ── Search dropdown (shared desktop + mobile) ─────────────────────────────
  const SearchDropdown = () => (
    <div className="zv-srch-drop">
      {searchLoading ? (
        [1, 2, 3].map(i => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0.7rem 0.9rem', background: '#f7f7f7', borderBottom: '1px solid #ebebeb' }}>
            <div className="zv-sk" style={{ width: 36, height: 36, borderRadius: 8, flexShrink: 0 }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div className="zv-sk" style={{ height: 10, width: '50%' }} />
              <div className="zv-sk" style={{ height: 9, width: '35%' }} />
            </div>
          </div>
        ))
      ) : searchResults.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem 1rem', gap: '8px', background: '#f7f7f7' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ddd" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#bbb', fontWeight: 500 }}>No services found</p>
        </div>
      ) : (
        searchResults.map((item, idx) => (
          <button key={item.categoryId} className={`zv-srch-item${activeIndex === idx ? ' active' : ''}`}
            onMouseEnter={() => setActiveIndex(idx)} onMouseLeave={() => setActiveIndex(-1)}
            onClick={() => handleSelectResult(item)}>
            <div style={{ width: 36, height: 36, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: '#f5f5f5', border: '1px solid #f0f0f0' }}>
              {item.categoryImage
                ? <img src={item.categoryImage} alt={item.categoryName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></svg></div>
              }
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: '0 0 2px', fontSize: '0.85rem', fontWeight: 600, color: '#1a1a1a', textTransform: 'capitalize', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.categoryName}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <MiniStars rating={item.overallRating} />
                <span style={{ fontSize: '0.7rem', color: '#aaa', fontWeight: 500 }}>{item.overallRating.toFixed(1)} ({item.totalReviews} {item.totalReviews === 1 ? 'review' : 'reviews'})</span>
              </div>
            </div>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="m9 18 6-6-6-6" /></svg>
          </button>
        ))
      )}
    </div>
  );

  return (
    <>
      <style>{CSS}</style>

      {/* ══════════ HEADER BAR ══════════ */}
      <header className="zv-header">

        {/* Logo */}
        <a href="/"><div className="zv-logo">
          <Image src="/img/Logo.png" alt="Zolvo Logo" width={120} height={70} priority style={{ width: '100%', height: '100%', objectFit: 'contain' }} />

        </div></a>

        {/* Desktop: nav + search — hidden on mobile via CSS */}
        <div className="zv-mid">
          <nav className="zv-nav">
            <a href="/">Home</a>
            <button className="zv-nav-btn" onClick={() => requireAuth(() => router.push('/service-request-list'))}>History</button>
            <a href="http://18.188.82.54/zolvo/about-us" target="_blank" rel="noopener noreferrer">About Us</a>
          </nav>
          <div ref={searchRef} className="zv-search-wrap">
            <form onSubmit={handleSearchSubmit} className={`zv-search-form${isOpen ? ' open' : ''}`}>
              <input type="text" placeholder="Search Services" value={searchVal}
                onChange={handleSearchChange} onFocus={handleSearchFocus} onKeyDown={handleSearchKeyDown}
                autoComplete="off" className={`zv-search-input${isOpen ? ' open-left' : ''}`} />
              <button type="submit" className={`zv-search-btn${isOpen ? ' open-right' : ''}`}>
                {searchLoading ? <Spin /> : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>}
              </button>
            </form>
            {showDropdown && <SearchDropdown />}
          </div>
        </div>

        {/* Right icons — always visible */}
        <div className="zv-right">
          {isLoggedIn && (
            <button className="zv-loc-pill" onClick={() => router.push('/select-location')} title={locationLabel || 'Setting location...'}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
              <span className="zv-loc-text" style={{ opacity: locationLabel ? 1 : 0.85 }}>
                {selectedAddress
                  ? selectedAddress.location
                  : 'Setting location...'}
              </span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="m6 9 6 6 6-6" /></svg>
            </button>
          )}

          {/* Bell */}
          <div ref={notifRef} style={{ position: 'relative', flexShrink: 0 }}>
            <button className="zv-icon-btn" onClick={handleBellClick} style={{ backgroundColor: showNotifDropdown ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.15)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
              {unreadCount > 0 && <span className="zv-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
            </button>
            {showNotifDropdown && isLoggedIn && (
              <div className="zv-notif-drop">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.85rem 1rem 0.7rem', borderBottom: '1px solid #f5f5f5' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
                  <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#1a1a1a' }}>Notifications</span>
                  {unreadCount > 0 && <span style={{ fontSize: '0.65rem', fontWeight: 700, background: '#ED0007', color: 'white', borderRadius: '10px', padding: '1px 6px' }}>{unreadCount} new</span>}
                </div>
                <div style={{ maxHeight: '380px', overflowY: 'auto' }}>
                  {notifLoading ? [1, 2, 3].map(i => (
                    <div key={i} style={{ display: 'flex', gap: '10px', padding: '0.85rem 1rem', borderBottom: '1px solid #f9f9f9' }}>
                      <div className="zv-sk" style={{ width: 38, height: 38, borderRadius: '50%', flexShrink: 0 }} />
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '4px' }}>
                        <div className="zv-sk" style={{ height: 10, width: '55%' }} />
                        <div className="zv-sk" style={{ height: 10, width: '85%' }} />
                      </div>
                    </div>
                  )) : notifications.length === 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2.5rem 1rem', gap: '10px' }}>
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#ddd" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
                      <p style={{ margin: 0, fontSize: '0.82rem', color: '#bbb', fontWeight: 500 }}>No notifications yet</p>
                    </div>
                  ) : notifications.map((n, idx) => (
                    <div key={n.id} className="zv-notif-item" style={{ display: 'flex', gap: '10px', padding: '0.85rem 1rem', borderBottom: idx < notifications.length - 1 ? '1px solid #f5f5f5' : 'none', background: n.isRead ? 'white' : '#fff8f8', cursor: 'default', transition: 'background 0.15s' }}>
                      <div style={{ width: 38, height: 38, borderRadius: '50%', background: n.isRead ? '#f5f5f5' : '#fff0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: n.isRead ? '1px solid #ececec' : '1px solid #fecaca' }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={n.isRead ? '#aaa' : '#ED0007'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '6px', marginBottom: '3px' }}>
                          <p style={{ margin: 0, fontSize: '0.82rem', fontWeight: n.isRead ? 500 : 700, color: '#1a1a1a', lineHeight: 1.3 }}>{n.title}</p>
                          <span style={{ fontSize: '0.65rem', color: '#bbb', whiteSpace: 'nowrap', flexShrink: 0, marginTop: '1px' }}>{formatTime(n.createdAt)}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: '#888', lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as const }}>{n.message}</p>
                        {!n.isRead && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#ED0007', marginTop: '5px' }} />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div ref={menuRef} style={{ position: 'relative', flexShrink: 0 }}>
            <button className="zv-icon-btn" onClick={() => { setShowUserMenu(v => !v); setShowNotifDropdown(false); }} style={{ backgroundColor: showUserMenu ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.15)' }}>
              {logoutLoading ? <Spin /> : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>}
            </button>
            {showUserMenu && (
              <div className="zv-drop">
                {isLoggedIn ? (
                  <>
                    <button className="zv-menu-item" onClick={() => { setShowUserMenu(false); router.push('/my-profile'); }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>My Profile
                    </button>
                    <div className="zv-divider" />
                    <button className="zv-menu-item" onClick={() => { setShowUserMenu(false); router.push('/language-update'); }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>Language
                    </button>
                    <div className="zv-divider" />
                    <button className="zv-menu-item danger" onClick={handleLogout} disabled={logoutLoading}>
                      {logoutLoading ? <><Spin size={13} color="#ED0007" />Logging out…</> : <><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>Logout</>}
                    </button>
                  </>
                ) : (
                  <button className="zv-menu-item" onClick={() => { setShowUserMenu(false); router.push('/login'); }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>Login
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Hamburger — CSS shows only on mobile */}
          <button className="zv-hamburger" onClick={() => setMobileOpen(v => !v)}>
            {mobileOpen
              ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
              : <><span className="zv-bar" /><span className="zv-bar mid" /><span className="zv-bar" /></>
            }
          </button>
        </div>
      </header>

      {/* ══════════ MOBILE DRAWER ══════════ */}
      <div className={`zv-overlay${mobileOpen ? ' open' : ''}`} onClick={() => setMobileOpen(false)} />

      {mobileOpen && (
        <div className="zv-drawer">

          {/* Search */}
          <div className="zv-drawer-search">
            <div ref={mobSrchRef} style={{ position: 'relative', width: '100%' }}>
              <form onSubmit={handleSearchSubmit} className={`zv-search-form${isOpen ? ' open' : ''}`} style={{ height: '44px', borderRadius: isOpen ? '10px 10px 0 0' : '10px' }}>
                <input type="text" placeholder="Search Services" value={searchVal}
                  onChange={handleSearchChange} onFocus={handleSearchFocus} onKeyDown={handleSearchKeyDown}
                  autoComplete="off"
                  style={{ flex: 1, padding: '0 1rem', border: 'none', fontSize: '0.95rem', background: 'white', color: '#333', outline: 'none', height: '100%', minWidth: 0, borderRadius: isOpen ? '10px 0 0 0' : '10px 0 0 10px' }} />
                <button type="submit" style={{ padding: '0 0.85rem', background: '#ED0007', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, border: 'none', borderRadius: isOpen ? '0 10px 0 0' : '0 10px 10px 0' }}>
                  {searchLoading ? <Spin size={16} /> : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>}
                </button>
              </form>
              {showDropdown && <SearchDropdown />}
            </div>
          </div>

          {/* Location row */}
          {isLoggedIn && locationLabel && (
            <button className="zv-drawer-link" onClick={() => { setMobileOpen(false); router.push('/select-location'); }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
              <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#555', fontWeight: 500, fontSize: '0.88rem' }}>{locationLabel}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="m9 18 6-6-6-6" /></svg>
            </button>
          )}

          {/* Nav links */}
          <a className="zv-drawer-link" href="/" onClick={() => setMobileOpen(false)}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
            <span>Home</span>
          </a>
          <button className="zv-drawer-link" onClick={() => { setMobileOpen(false); requireAuth(() => router.push('/service-request-list')); }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>
            <span>History</span>
          </button>
          <a className="zv-drawer-link" href="http://18.188.82.54/zolvo/about-us" target="_blank" rel="noopener noreferrer" onClick={() => setMobileOpen(false)}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
            <span>About Us</span>
          </a>

          {isLoggedIn && (
            <>
              <button className="zv-drawer-link" onClick={() => { setMobileOpen(false); router.push('/my-profile'); }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                <span>My Profile</span>
              </button>
              <button className="zv-drawer-link" onClick={() => { setMobileOpen(false); router.push('/language-update'); }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>
                <span>Language</span>
              </button>
            </>
          )}

          <div className="zv-drawer-footer">
            {isLoggedIn ? (
              <button className="zv-drawer-footer-btn logout" onClick={handleLogout} disabled={logoutLoading}>
                {logoutLoading ? <><Spin size={15} color="#ED0007" />Logging out…</> : <><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ED0007" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>Logout</>}
              </button>
            ) : (
              <button className="zv-drawer-footer-btn login" onClick={() => { setMobileOpen(false); router.push('/login'); }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>
                Login
              </button>
            )}
          </div>

        </div>
      )}

      <LoginPopup open={showLoginPopup} onClose={() => setShowLoginPopup(false)} onLogin={() => { setShowLoginPopup(false); router.push('/login'); }} />
    </>
  );
};

export default Header;