'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  addressListApi, saveAddressApi, updateAddressApi,
  setDefaultAddressApi,
} from '@/services/authService';
import type { AddressItem } from '@/services/models/authModel';

const MAPS_KEY = 'AIzaSyDL_daFG1mVdiopxO3mCfM-TdSXOVHpN_s';

// ─── Google Maps type shims ───────────────────────────────────────────────────
// Avoids "Cannot find namespace 'google'" errors when @types/google-maps is not
// installed. All google.maps usage goes through these local aliases.
type GMLatLng        = { lat: () => number; lng: () => number };
type GMLatLngLiteral = { lat: number; lng: number };
type GMMap           = {
  setCenter: (c: GMLatLngLiteral) => void;
  setZoom  : (z: number) => void;
};
type GMMarker = {
  setPosition: (p: GMLatLngLiteral) => void;
  getPosition : () => GMLatLng;
  setMap      : (m: GMMap | null) => void;
  addListener : (e: string, h: () => void) => void;
};
type GMAutocomplete = {
  getPlace    : () => { geometry?: { location?: GMLatLng }; address_components?: GMAddressComponent[]; formatted_address?: string };
  addListener : (e: string, h: () => void) => void;
};
type GMAddressComponent = { types: string[]; long_name: string };
type GMGeocoderResult   = { address_components: GMAddressComponent[]; formatted_address: string };
type GMGeocoderStatus   = string;
type GMMapMouseEvent    = { latLng: GMLatLng | null };

// Typed window accessor
const gm = () => (window as unknown as {
  google: {
    maps: {
      Map          : new (el: HTMLElement, opts: object) => GMMap;
      Marker       : new (opts: { map: GMMap; draggable: boolean; position: GMLatLngLiteral }) => GMMarker;
      Geocoder     : new () => { geocode: (req: { location: GMLatLngLiteral }, cb: (r: GMGeocoderResult[] | null, s: GMGeocoderStatus) => void) => void };
      event        : { clearInstanceListeners: (obj: unknown) => void };
      places       : {
        Autocomplete: new (el: HTMLInputElement, opts: object) => GMAutocomplete;
      };
    };
  };
}).google.maps;

// ─── Constants ────────────────────────────────────────────────────────────────
const STATIC_TYPES = [
  { id: 1, label: 'Home',   key: 'Home'   },
  { id: 2, label: 'Office', key: 'Office' },
  { id: 3, label: 'Others', key: 'Others' },
];
const STATIC_TYPE_IDS: Record<string, number> = { Home: 1, Office: 2, Others: 3 };

interface PickedLocation { lat: number; lng: number; address: string; zipCode: string; }
interface AddressForm    { doorNo: string; landmark: string; typeKey: string; }

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  *, *::before, *::after { box-sizing: border-box; }

  @keyframes spin    { to { transform: rotate(360deg); } }
  @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
  @keyframes fadeUp  { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }

  .sl-search:focus { border-color:#ED0007 !important; box-shadow:0 0 0 3px rgba(237,0,7,0.08) !important; }
  .sl-search::placeholder { color:#bbb; }
  .pac-container { z-index:9999 !important; }

  .addr-card { transition:box-shadow .15s,border-color .15s,transform .15s; }
  .addr-card:hover { transform:translateY(-1px); }

  .type-chip { transition:all .15s; }
  .type-chip:hover { border-color:#ED0007 !important; background:#fff5f5 !important; }
  .type-chip.active { border-color:#ED0007 !important; background:#fff5f5 !important; color:#ED0007 !important; font-weight:700 !important; }

  .sl-input { width:100%; padding:0.65rem 0.85rem; border:1.5px solid #e5e5e5; border-radius:8px; font-size:0.88rem; color:#222; background:#fff; outline:none; transition:border-color .2s,box-shadow .2s; }
  .sl-input:focus { border-color:#ED0007; box-shadow:0 0 0 3px rgba(237,0,7,0.08); }
  .sl-input::placeholder { color:#bbb; }

  .icon-btn { transition:background .15s; border-radius:6px; }
  .icon-btn:hover { background:#f5f5f5 !important; }
  .def-btn:hover:not(:disabled) { border-color:#16a34a !important; color:#16a34a !important; }
  .conf-btn:hover:not(:disabled) { filter:brightness(0.93); }

  /* ── Layout: desktop side-by-side ── */
  .sl-layout {
    display: grid;
    grid-template-columns: 1fr 400px;
    height: calc(100vh - 56px);
    overflow: hidden;
  }
  .sl-map-col  { position:relative; height:100%; }
  .sl-list-col { height:100%; overflow-y:auto; background:#f5f5f5; border-left:1px solid #ececec; display:flex; flex-direction:column; }

  /* ── Top bar ── */
  .sl-topbar {
    background:#fff;
    border-bottom:1px solid #ececec;
    padding:0.65rem 1rem;
    display:flex;
    align-items:center;
    gap:0.75rem;
    flex-shrink:0;
  }
  .sl-topbar-search { flex:1; position:relative; min-width:0; }
  .sl-loc-btn {
    display:flex; align-items:center; gap:0.35rem;
    padding:0.4rem 0.8rem;
    background:#fff; border:1.5px solid #ED0007;
    border-radius:8px; cursor:pointer;
    font-size:0.78rem; font-weight:600; color:#ED0007;
    flex-shrink:0; white-space:nowrap;
  }

  /* ── Map bottom bar ── */
  .sl-map-bar {
    position:absolute; bottom:0; left:0; right:0;
    background:rgba(255,255,255,0.97);
    border-top:1px solid #ececec;
    padding:0.65rem 1rem;
    display:flex; align-items:center; gap:0.75rem;
    backdrop-filter:blur(4px);
  }

  /* ── MOBILE: stack map above list ── */
  @media (max-width: 768px) {
    .sl-layout {
      grid-template-columns: 1fr;
      grid-template-rows: 45vh 1fr;
      height: auto;
      overflow: visible;
      min-height: calc(100vh - 56px);
    }
    .sl-map-col  { height: 45vh; }
    .sl-list-col { height: auto; overflow-y: visible; border-left: none; border-top: 1px solid #ececec; }

    /* Collapse topbar on very small screens */
    .sl-topbar { flex-wrap: wrap; gap: 0.5rem; padding: 0.6rem 0.75rem; }
    .sl-topbar-search { min-width: calc(100% - 130px); }
    .sl-loc-btn { font-size: 0.73rem; padding: 0.38rem 0.65rem; }

    /* Form grid → single column on narrow */
    .sl-form-grid { grid-template-columns: 1fr !important; }

    /* Address cards slightly more compact */
    .addr-card { padding: 0.65rem 0.75rem !important; }

    /* Type chips wrap */
    .sl-type-row { flex-wrap: wrap; }
  }

  @media (max-width: 380px) {
    .sl-topbar { flex-direction: column; align-items: stretch; }
    .sl-topbar-search { min-width: 100%; }
    .sl-loc-btn { justify-content: center; }
  }
`;

// ─── Address icon ─────────────────────────────────────────────────────────────
const AddrIcon = ({ type, size = 18, color = 'currentColor' }: { type: string; size?: number; color?: string }) => {
  const t = (type || '').toLowerCase();
  if (t.includes('home'))
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
  if (t.includes('office') || t.includes('work'))
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;
};

// ─── Spinner ──────────────────────────────────────────────────────────────────
const Spin = ({ size = 14, color = '#ED0007', border = 'rgba(237,0,7,.25)' }: { size?: number; color?: string; border?: string }) => (
  <span style={{ width: size, height: size, border: `2px solid ${border}`, borderTopColor: color, borderRadius: '50%', animation: 'spin .7s linear infinite', display: 'inline-block', flexShrink: 0 }} />
);

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function SelectLocationPage() {
  const router = useRouter();

  const [mapLoaded,  setMapLoaded]  = useState(false);
  const [locating,   setLocating]   = useState(false);
  const [picked,     setPicked]     = useState<PickedLocation | null>(null);

  const [addresses,        setAddresses]        = useState<AddressItem[]>([]);
  const [listLoading,      setListLoading]       = useState(true);
  const [isNewUser,        setIsNewUser]         = useState(false);
  const [showForm,         setShowForm]          = useState(false);
  const [editingAddr,      setEditingAddr]       = useState<AddressItem | null>(null);
  const [form,             setForm]              = useState<AddressForm>({ doorNo: '', landmark: '', typeKey: '' });
  const [saving,           setSaving]            = useState(false);
  const [formErr,          setFormErr]           = useState('');
  const [selectedId,       setSelectedId]        = useState<number | null>(null);
  const [defaultId,        setDefaultId]         = useState<number | null>(null);
  const [settingDefaultId, setSettingDefaultId]  = useState<number | null>(null);
  const [toast,            setToast]             = useState('');

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mapRef     = useRef<HTMLDivElement>(null);
  const mapObj     = useRef<GMMap | null>(null);
  const markerRef  = useRef<GMMarker | null>(null);
  const searchRef  = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3000);
  };

  // ── Load Google Maps script ───────────────────────────────────────────────
  useEffect(() => {
    type W = Record<string, unknown>;
    const w = window as unknown as W;
    if (w.google && (w.google as W).maps) { setMapLoaded(true); return; }
    if (document.querySelector('script[src*="maps.googleapis.com"]')) {
      let t: ReturnType<typeof setTimeout>;
      const check = () => { (window as unknown as W).google ? setMapLoaded(true) : (t = setTimeout(check, 150)); };
      check();
      return () => clearTimeout(t);
    }
    const cb = '_zvMapReady';
    w[cb] = () => { setMapLoaded(true); delete (window as unknown as W)[cb]; };
    const s = document.createElement('script');
    s.src   = `https://maps.googleapis.com/maps/api/js?key=${MAPS_KEY}&libraries=places&loading=async&callback=${cb}`;
    s.async = true;
    document.head.appendChild(s);
    return () => { delete (window as unknown as W)[cb]; };
  }, []);

  // ── Init map ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || mapObj.current) return;
    const Maps = gm();
    const defaultPos = { lat: 12.9716, lng: 77.5946 };

    const map = new Maps.Map(mapRef.current, {
      center: defaultPos, zoom: 14,
      mapTypeControl: false, streetViewControl: false,
      fullscreenControl: false, zoomControl: true,
    });
    mapObj.current = map;

    const marker = new Maps.Marker({ map, draggable: true, position: defaultPos });
    markerRef.current = marker;

    marker.addListener('dragend', () => {
      const pos = marker.getPosition();
      reverseGeocode(pos.lat(), pos.lng());
    });

    // map click — use loose type since GMMap doesn't expose addListener
    (map as unknown as { addListener: (e: string, h: (ev: GMMapMouseEvent) => void) => void })
      .addListener('click', (e: GMMapMouseEvent) => {
        if (!e.latLng) return;
        marker.setPosition({ lat: e.latLng.lat(), lng: e.latLng.lng() });
        reverseGeocode(e.latLng.lat(), e.latLng.lng());
      });

    if (searchRef.current) {
      const ac = new Maps.places.Autocomplete(searchRef.current, { types: ['geocode'] });
      ac.addListener('place_changed', () => {
        const place = ac.getPlace();
        if (!place.geometry?.location) return;
        const plat = place.geometry.location.lat();
        const plng = place.geometry.location.lng();
        map.setCenter({ lat: plat, lng: plng });
        map.setZoom(16);
        marker.setPosition({ lat: plat, lng: plng });
        extractAddress(place.address_components ?? [], plat, plng, place.formatted_address ?? '');
      });
    }

    // Restore previously picked location
    try {
      const raw = sessionStorage.getItem('update_profile_draft_loc');
      if (raw) {
        const loc: PickedLocation = JSON.parse(raw);
        if (loc.lat && loc.lng) {
          map.setCenter({ lat: loc.lat, lng: loc.lng });
          map.setZoom(15);
          marker.setPosition({ lat: loc.lat, lng: loc.lng });
          setPicked(loc);
        }
      }
    } catch {}

    return () => {
      Maps.event.clearInstanceListeners(map);
      Maps.event.clearInstanceListeners(marker);
      marker.setMap(null);
      mapObj.current   = null;
      markerRef.current = null;
    };
  }, [mapLoaded]);

  // ── Fetch addresses ───────────────────────────────────────────────────────
  useEffect(() => {
    const userId  = localStorage.getItem('user_id') ?? '';
    const user    = JSON.parse(localStorage.getItem('user') ?? '{}');
    const newUser = (user?.step ?? 0) === 0;
    setIsNewUser(newUser);

    if (newUser) {
      const door     = sessionStorage.getItem('update_profile_draft_door')     ?? '';
      const landmark = sessionStorage.getItem('update_profile_draft_landmark') ?? '';
      const addrId   = sessionStorage.getItem('update_profile_draft_addr_id');
      const typeKey  = addrId ? (STATIC_TYPES.find(t => t.id === Number(addrId))?.key ?? '') : '';
      if (door || landmark || typeKey) setForm(f => ({ ...f, doorNo: door, landmark, typeKey }));
      setListLoading(false);
      return;
    }

    addressListApi(userId).then(res => {
      if (res?.isSuccess) {
        setAddresses(res.addresses);
        const def = res.addresses.find(a => a.isDefault);
        if (def) {
          setDefaultId(def.id);
          setSelectedId(def.id);
          persistDefault(def);
        } else if (res.addresses.length) {
          setSelectedId(res.addresses[0].id);
        }
      }
    }).finally(() => setListLoading(false));
  }, []);

  // ── Pan map when selected address changes ────────────────────────────────
  const selectedAddr = addresses.find(a => a.id === selectedId);
  useEffect(() => {
    if (!selectedAddr || !mapObj.current) return;
    const lat = parseFloat(selectedAddr.latitude);
    const lng = parseFloat(selectedAddr.longitude);
    if (!isNaN(lat) && !isNaN(lng)) {
      mapObj.current.setCenter({ lat, lng });
      mapObj.current.setZoom(15);
      markerRef.current?.setPosition({ lat, lng });
    }
  }, [selectedId]); // eslint-disable-line

  // ── Geocoding helpers ─────────────────────────────────────────────────────
  const reverseGeocode = (rlat: number, rlng: number) => {
    new (gm().Geocoder)().geocode(
      { location: { lat: rlat, lng: rlng } },
      (results, status) => {
        if (status === 'OK' && results?.[0])
          extractAddress(results[0].address_components, rlat, rlng, results[0].formatted_address);
      }
    );
  };

  const extractAddress = (
    comps: GMAddressComponent[], rlat: number, rlng: number, formatted: string
  ) => {
    let zip = '';
    for (const c of comps) if (c.types.includes('postal_code')) zip = c.long_name;
    setPicked({ lat: rlat, lng: rlng, address: formatted, zipCode: zip });
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude: glat, longitude: glng } }) => {
        mapObj.current?.setCenter({ lat: glat, lng: glng });
        mapObj.current?.setZoom(16);
        markerRef.current?.setPosition({ lat: glat, lng: glng });
        reverseGeocode(glat, glng);
        setLocating(false);
      },
      () => setLocating(false)
    );
  };

  const persistDefault = (addr: AddressItem) => {
    try {
      const user = JSON.parse(localStorage.getItem('user') ?? '{}');
      // Write to defaultAddress (primary) AND top-level fields (fallback for Header).
      user.defaultAddress = addr;
      // Mirror key location fields to top level so Header.syncFromStorage finds them
      // immediately after login without needing to visit SelectLocationPage first.
      user.location    = addr.location    ?? user.location    ?? '';
      user.landmark    = addr.landmark    ?? user.landmark    ?? '';
      user.doorNo      = addr.doorNo      ?? user.doorNo      ?? '';
      user.zipCode     = addr.zipCode     ?? user.zipCode     ?? '';
      user.addressType = addr.addressType ?? user.addressType ?? '';
      localStorage.setItem('user', JSON.stringify(user));
      window.dispatchEvent(new Event('storage'));
    } catch {}
  };

  // ── Actions ───────────────────────────────────────────────────────────────
  const handleConfirmLocation = () => {
    if (!picked) return;
    sessionStorage.setItem('selected_location', JSON.stringify(picked));
    sessionStorage.setItem('update_profile_draft_loc', JSON.stringify(picked));
    // Mirror picked location to user.defaultAddress so Header updates immediately
    try {
      const user = JSON.parse(localStorage.getItem('user') ?? '{}');
      user.defaultAddress = { ...( user.defaultAddress ?? {}), location: picked.address, zipCode: picked.zipCode, latitude: String(picked.lat), longitude: String(picked.lng) };
      user.location = picked.address;
      user.zipCode  = picked.zipCode;
      localStorage.setItem('user', JSON.stringify(user));
      window.dispatchEvent(new Event('storage'));
    } catch {}
    router.back();
  };

  const handleSelectSaved = (addr: AddressItem) => {
    setSelectedId(addr.id);
    const loc: PickedLocation = { lat: parseFloat(addr.latitude)||0, lng: parseFloat(addr.longitude)||0, address: addr.location, zipCode: addr.zipCode };
    sessionStorage.setItem('selected_location', JSON.stringify(loc));
    sessionStorage.setItem('update_profile_draft_loc', JSON.stringify(loc));
    // Persist to localStorage so Header location label updates immediately on return
    persistDefault({ ...addr, isDefault: true });
    router.back();
  };

  const openAddForm = () => {
    setEditingAddr(null);
    setForm({ doorNo: '', landmark: '', typeKey: '' });
    setFormErr('');
    setShowForm(true);
    setTimeout(() => document.getElementById('addr-form-section')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100);
  };

  const openEditForm = (addr: AddressItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const loc: PickedLocation = { lat: parseFloat(addr.latitude)||0, lng: parseFloat(addr.longitude)||0, address: addr.location, zipCode: addr.zipCode };
    setPicked(loc);
    if (mapObj.current && markerRef.current && loc.lat && loc.lng) {
      mapObj.current.setCenter({ lat: loc.lat, lng: loc.lng });
      mapObj.current.setZoom(15);
      markerRef.current.setPosition({ lat: loc.lat, lng: loc.lng });
    }
    const typeKey = STATIC_TYPES.find(t => t.key.toLowerCase() === addr.addressType.toLowerCase())?.key ?? '';
    setEditingAddr(addr);
    const doorNo   = addr.doorNo   || (addr as unknown as Record<string,string>)['door_no']  || '';
    const landmark = addr.landmark || (addr as unknown as Record<string,string>)['landmark'] || '';
    setForm({ doorNo, landmark, typeKey });
    setFormErr('');
    setShowForm(true);
    setTimeout(() => document.getElementById('addr-form-section')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100);
  };

  const handleSaveAddress = async () => {
    if (!picked)             { setFormErr('Please pick a location on the map first.'); return; }
    if (!form.doorNo.trim()) { setFormErr('Door No. is required.'); return; }
    if (!form.typeKey)       { setFormErr('Please select an address type.'); return; }
    setFormErr('');

    if (isNewUser) {
      const typeId = STATIC_TYPE_IDS[form.typeKey] ?? 1;
      sessionStorage.setItem('update_profile_draft_loc',      JSON.stringify({ lat: picked.lat, lng: picked.lng, address: picked.address, zipCode: picked.zipCode }));
      sessionStorage.setItem('selected_location',             JSON.stringify({ lat: picked.lat, lng: picked.lng, address: picked.address, zipCode: picked.zipCode }));
      sessionStorage.setItem('update_profile_draft_addr_id',  String(typeId));
      sessionStorage.setItem('update_profile_draft_door',     form.doorNo.trim());
      sessionStorage.setItem('update_profile_draft_landmark', form.landmark.trim());
      router.replace('/update-profile');
      return;
    }

    setSaving(true);
    const userId  = localStorage.getItem('user_id') ?? '';
    const typeId  = STATIC_TYPE_IDS[form.typeKey] ?? 1;
    const payload = { user_id: userId, door_no: form.doorNo.trim(), location: picked.address, landmark: form.landmark.trim(), latitude: String(picked.lat), longitude: String(picked.lng), address_type: String(typeId), zip_code: picked.zipCode };
    const result  = editingAddr
      ? await updateAddressApi({ ...payload, address_id: String(editingAddr.id) })
      : await saveAddressApi(payload);
    setSaving(false);

    if (result.isSuccess && result.address) {
      // Normalise addressType: API may return numeric ID ("1","2","3") instead of label.
      // Map it to the human label so the UI shows "Home"/"Office"/"Others" immediately.
      const TYPE_LABELS: Record<string,string> = {
        '1':'Home',   '2':'Office',   '3':'Others', '4':'Others',
        'home':'Home','office':'Office','others':'Others',
      };
      const normalisedAddr = {
        ...result.address,
        addressType: TYPE_LABELS[String(result.address.addressType).trim()]
          ?? TYPE_LABELS[String(result.address.addressType).trim().toLowerCase()]
          ?? result.address.addressType,
      };
      if (editingAddr) {
        setAddresses(prev => prev.map(a => a.id === editingAddr.id ? normalisedAddr : a));
        showToast('Address updated!');
      } else {
        setAddresses(prev => [normalisedAddr, ...prev]);
        showToast('Address saved!');
      }
      setShowForm(false); setEditingAddr(null);
      setForm({ doorNo: '', landmark: '', typeKey: '' }); setPicked(null);
    } else {
      setFormErr(result.message || 'Failed to save address.');
    }
  };

  const handleSetDefault = async (addr: AddressItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (addr.isDefault || settingDefaultId !== null) return;
    setSettingDefaultId(addr.id);
    const result = await setDefaultAddressApi(addr);
    setSettingDefaultId(null);
    if (result.isSuccess) {
      setDefaultId(addr.id);
      setAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === addr.id })));
      persistDefault({ ...addr, isDefault: true });
      showToast('Default address updated!');
    } else showToast(result.message || 'Failed to set default.');
  };

  const typeLabel = (t: string) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();

  return (
    <>
      <style>{CSS}</style>

      {toast && (
        <div style={{ position:'fixed', bottom:'2rem', left:'50%', transform:'translateX(-50%)', background:'#1a1a1a', color:'white', padding:'0.65rem 1.4rem', borderRadius:'40px', fontSize:'0.88rem', fontWeight:600, zIndex:9999, animation:'fadeUp .3s ease', whiteSpace:'nowrap' }}>
          {toast}
        </div>
      )}

      <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh', background:'#f5f5f5' }}>
        <main style={{ flex:1, display:'flex', flexDirection:'column' }}>

          {/* ── Top bar ── */}
          <div className="sl-topbar">
            <button onClick={() => router.back()} style={{ width:36, height:36, borderRadius:'50%', border:'none', background:'#f5f5f5', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="m12 5-7 7 7 7"/></svg>
            </button>
            <span style={{ fontWeight:700, fontSize:'0.95rem', color:'#111', flexShrink:0 }}>Select Location</span>

            <div className="sl-topbar-search">
              <span style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', pointerEvents:'none', display:'flex' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              </span>
              <input ref={searchRef} className="sl-search"
                type="text" placeholder="Search for area, street name…"
                style={{ width:'100%', padding:'0.6rem 1rem 0.6rem 2rem', border:'1.5px solid #e5e5e5', borderRadius:'8px', fontSize:'0.85rem', color:'#222', outline:'none', background:'#fafafa' }} />
            </div>

            <button className="sl-loc-btn" onClick={getCurrentLocation} disabled={locating}>
              {locating ? <Spin size={12} /> : <svg width="13" height="13" viewBox="0 0 15 15" fill="none"><path d="M7.50055 4.77306C5.99361 4.77306 4.77309 5.99361 4.77309 7.50052C4.77309 9.00742 5.99361 10.228 7.50055 10.228C9.00749 10.228 10.228 9.00745 10.228 7.50055C10.228 5.99364 9.00745 4.77306 7.50055 4.77306ZM13.5964 6.81866C13.2828 3.97527 11.0258 1.71831 8.18241 1.40466V0H6.81866V1.40466C3.97527 1.71831 1.71831 3.97527 1.40466 6.81866H0V8.18241H1.40466C1.71831 11.0258 3.97531 13.2828 6.81869 13.5964V15.0011H8.18241V13.5964C11.0258 13.2828 13.2828 11.0258 13.5964 8.18241H15.0011V6.81866H13.5964ZM7.50055 12.2736C4.86514 12.2736 2.72749 10.136 2.72749 7.50055C2.72749 4.86514 4.86514 2.72749 7.50055 2.72749C10.136 2.72749 12.2736 4.86511 12.2736 7.50055C12.2736 10.136 10.136 12.2736 7.50055 12.2736Z" fill="#CC0E14"/></svg>}
              Use current
            </button>
          </div>

          {/* ── Two-col / stacked layout ── */}
          <div className="sl-layout">

            {/* ── Map ── */}
            <div className="sl-map-col">
              <div ref={mapRef} style={{ width:'100%', height:'100%' }} />
              {!mapLoaded && (
                <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', background:'#f5f5f5', gap:'0.5rem', color:'#aaa', fontSize:'0.85rem' }}>
                  <Spin size={18} border="#e0e0e0" color="#ccc" /> Loading map…
                </div>
              )}
              <div className="sl-map-bar">
                <div style={{ flex:1, minWidth:0 }}>
                  {picked ? (
                    <>
                      <p style={{ margin:0, fontSize:'0.82rem', fontWeight:600, color:'#111', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{picked.address}</p>
                      {picked.zipCode && <p style={{ margin:'1px 0 0', fontSize:'0.72rem', color:'#888' }}>PIN: {picked.zipCode}</p>}
                    </>
                  ) : (
                    <p style={{ margin:0, fontSize:'0.8rem', color:'#aaa' }}>Search or tap the map to pick a location</p>
                  )}
                </div>
                {/* <button className="conf-btn" onClick={handleConfirmLocation} disabled={!picked}
                  style={{ flexShrink:0, padding:'0.55rem 1.1rem', background: picked?'#ED0007':'#e5e5e5', color: picked?'#fff':'#aaa', border:'none', borderRadius:'8px', fontWeight:700, fontSize:'0.85rem', cursor: picked?'pointer':'not-allowed', transition:'background .2s' }}>
                  Confirm
                </button> */}
              </div>
            </div>

            {/* ── Address list + form ── */}
            <div className="sl-list-col">

              {!isNewUser && (
                <div style={{ padding:'0.85rem 1rem 0', background:'#fff', borderBottom:'1px solid #ececec', flexShrink:0 }}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'0.65rem' }}>
                    <span style={{ fontWeight:700, fontSize:'0.88rem', color:'#111' }}>Saved Addresses</span>
                    <button onClick={openAddForm} style={{ display:'flex', alignItems:'center', gap:'0.3rem', padding:'0.35rem 0.75rem', background:'#ED0007', color:'#fff', border:'none', borderRadius:'7px', fontWeight:600, fontSize:'0.78rem', cursor:'pointer' }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
                      Add
                    </button>
                  </div>
                </div>
              )}

              <div style={{ flex:1, padding:'0.75rem', display:'flex', flexDirection:'column', gap:'0.6rem' }}>

                {/* Saved address list */}
                {!isNewUser && (
                  listLoading
                    ? [1,2,3].map(k => (
                        <div key={k} style={{ height:72, background:'linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)', backgroundSize:'200% 100%', animation:'shimmer 1.2s infinite', borderRadius:10 }} />
                      ))
                    : addresses.length === 0
                      ? <div style={{ textAlign:'center', padding:'1.5rem 0', color:'#bbb', fontSize:'0.85rem' }}>No saved addresses yet</div>
                      : addresses.map(addr => {
                          const isDef = addr.id === defaultId || addr.isDefault;
                          const isSel = addr.id === selectedId;
                          return (
                            <div key={addr.id} className="addr-card"
                              onClick={() => handleSelectSaved(addr)}
                              style={{ background: isDef?'#fff5f5': isSel?'#fff8f8':'#fff', borderRadius:12, border: isDef?'2px solid #ED0007': isSel?'2px solid rgba(237,0,7,0.3)':'1.5px solid #ececec', padding:'0.75rem 0.9rem', cursor:'pointer', boxShadow: isDef?'0 2px 10px rgba(237,0,7,0.1)':'none', display:'flex', alignItems:'flex-start', gap:'0.6rem' }}>
                              <div style={{ marginTop:2, flexShrink:0, color: isDef?'#ED0007':'#888' }}>
                                <AddrIcon type={addr.addressType} size={16} color={isDef?'#ED0007':'#888'} />
                              </div>
                              <div style={{ flex:1, minWidth:0 }}>
                                <div style={{ display:'flex', alignItems:'center', gap:'0.4rem', marginBottom:'0.2rem', flexWrap:'wrap' }}>
                                  <span style={{ fontSize:'0.72rem', fontWeight:700, color: isDef?'#ED0007':'#555', background: isDef?'#fff0f0':'#f5f5f5', border:`1px solid ${isDef?'#fecaca':'#e5e5e5'}`, borderRadius:4, padding:'1px 6px' }}>{typeLabel(addr.addressType)}</span>
                                  <span style={{ fontSize:'0.82rem', fontWeight:600, color:'#111' }}>{addr.doorNo}</span>
                                </div>
                                <p style={{ margin:0, fontSize:'0.76rem', color:'#666', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{addr.location}{addr.landmark?`, ${addr.landmark}`:''}</p>
                                {addr.zipCode && <p style={{ margin:'1px 0 0', fontSize:'0.7rem', color:'#aaa' }}>PIN: {addr.zipCode}</p>}
                              </div>
                              <div style={{ display:'flex', flexDirection:'column', gap:'0.3rem', flexShrink:0 }} onClick={e => e.stopPropagation()}>
                                <button className="icon-btn" onClick={e => openEditForm(addr, e)} title="Edit"
                                  style={{ display:'flex', alignItems:'center', justifyContent:'center', width:28, height:28, border:'1px solid #e5e5e5', background:'#fff', cursor:'pointer', padding:0 }}>
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                                </button>
                                {!isDef && (
                                  <button className="def-btn" onClick={e => handleSetDefault(addr, e)} disabled={settingDefaultId !== null} title="Set as default"
                                    style={{ display:'flex', alignItems:'center', justifyContent:'center', width:28, height:28, border:'1px solid #e5e5e5', background:'#fff', cursor: settingDefaultId!==null?'not-allowed':'pointer', padding:0, borderRadius:6, opacity: settingDefaultId!==null?0.6:1 }}>
                                    {settingDefaultId === addr.id
                                      ? <Spin size={10} color="#16a34a" border="rgba(22,163,74,.3)" />
                                      : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                                    }
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })
                )}

                {/* Add/Edit form */}
                {(showForm || isNewUser) && (
                  <div id="addr-form-section" style={{ background:'#fff', borderRadius:12, border:'1.5px solid #ececec', padding:'1rem', marginTop: isNewUser?0:'0.25rem' }}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'0.75rem' }}>
                      <p style={{ margin:0, fontSize:'0.84rem', fontWeight:700, color:'#333' }}>{editingAddr?'Edit Address':'New Address'}</p>
                      {!isNewUser && (
                        <button onClick={() => { setShowForm(false); setEditingAddr(null); setFormErr(''); }}
                          style={{ background:'none', border:'none', cursor:'pointer', color:'#aaa', fontSize:'1rem', lineHeight:1, padding:'2px 6px' }}>✕</button>
                      )}
                    </div>

                    {formErr && (
                      <div style={{ background:'#fff5f5', border:'1px solid #fecaca', borderRadius:6, padding:'0.5rem 0.75rem', marginBottom:'0.65rem', color:'#ED0007', fontSize:'0.78rem' }}>
                        {formErr}
                      </div>
                    )}

                    <div style={{ background:'#f9f9f9', border:'1px solid #ececec', borderRadius:7, padding:'0.5rem 0.75rem', marginBottom:'0.65rem', fontSize:'0.78rem', color: picked?'#333':'#aaa' }}>
                      {picked ? picked.address : 'Search above or tap the map pin to pick a location'}
                    </div>

                    {/* Door + Landmark — single col on mobile, two on desktop */}
                    <div className="sl-form-grid" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.5rem', marginBottom:'0.65rem' }}>
                      <div>
                        <label style={{ display:'block', fontSize:'0.75rem', fontWeight:600, color:'#555', marginBottom:'0.25rem' }}>Door No. *</label>
                        <input className="sl-input" placeholder="e.g. 24A" value={form.doorNo} onChange={e => setForm(f => ({ ...f, doorNo: e.target.value }))} />
                      </div>
                      <div>
                        <label style={{ display:'block', fontSize:'0.75rem', fontWeight:600, color:'#555', marginBottom:'0.25rem' }}>Landmark</label>
                        <input className="sl-input" placeholder="e.g. Near park" value={form.landmark} onChange={e => setForm(f => ({ ...f, landmark: e.target.value }))} />
                      </div>
                    </div>

                    <div style={{ marginBottom:'0.75rem' }}>
                      <label style={{ display:'block', fontSize:'0.75rem', fontWeight:600, color:'#555', marginBottom:'0.35rem' }}>Address Type *</label>
                      <div className="sl-type-row" style={{ display:'flex', gap:'0.5rem' }}>
                        {STATIC_TYPES.map(t => (
                          <button key={t.key} type="button"
                            className={`type-chip${form.typeKey===t.key?' active':''}`}
                            onClick={() => setForm(f => ({ ...f, typeKey: t.key }))}
                            style={{ padding:'0.3rem 0.75rem', border:'1.5px solid #e5e5e5', borderRadius:20, background:'#fff', fontSize:'0.78rem', fontWeight:600, color:'#555', cursor:'pointer' }}>
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button onClick={handleSaveAddress} disabled={saving}
                      style={{ width:'100%', padding:'0.65rem', background:'#ED0007', color:'#fff', border:'none', borderRadius:8, fontWeight:700, fontSize:'0.88rem', cursor: saving?'not-allowed':'pointer', opacity: saving?0.7:1, display:'flex', alignItems:'center', justifyContent:'center', gap:'0.4rem' }}>
                      {saving
                        ? <><Spin size={14} color="#fff" border="rgba(255,255,255,0.4)" /> Saving…</>
                        : editingAddr ? 'Update Address' : isNewUser ? 'Continue' : 'Save Address'
                      }
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}