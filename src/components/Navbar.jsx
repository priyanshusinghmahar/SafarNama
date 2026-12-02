import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogIn, LogOut, Menu, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useGeo } from '../context/GeoContext';
import Logo from './Logo';
import NavbarWeatherPill from './NavbarWeatherPill';

const SIDE_MENU_SECTIONS = [
  {
    title: 'Explore Devbhoomi',
    items: [
      { to: '/', icon: '🏠', label: 'Home' },
      { to: '/destinations', icon: '🏔️', label: '12 Famous Destinations' },
      { to: '/map', icon: '🗺️', label: 'Live GPS Traffic Map' },
      { to: '/weather', icon: '⛅', label: 'Current Location & Mountain Weather' },
      { to: '/gallery', icon: '📸', label: 'Mountain Photo Gallery' },
    ],
  },
  {
    title: 'Dham, Temples & Guides',
    items: [
      { to: '/temples-history', icon: '🛕', label: 'Temples & Jyotirlingas' },
      { to: '/events', icon: '🪔', label: 'Live Ganga Aarti & Fairs' },
      { to: '/guides', icon: '🧭', label: 'NIM Certified Mountain Guides' },
    ],
  },
  {
    title: 'Haat, Artisans & Cuisine',
    items: [
      { to: '/districts-haat', icon: '🛍️', label: '13 Districts Haat Store' },
      { to: '/artisans', icon: '🎨', label: 'Master Artisans & Aipan' },
      { to: '/food-shops', icon: '🍲', label: 'Famous Pahadi Food & Sweets' },
    ],
  },
  {
    title: 'AI Planner & Portals',
    items: [
      { to: '/ai-planner', icon: '✨', label: 'Custom Budget AI Planner' },
      { to: '/personal-suggester', icon: '🎯', label: 'Personal Mountain Suggester' },
      { to: '/my-trips', icon: '🎟️', label: 'My Booked Trips & Passes' },
      { to: '/portal/user', icon: '🧳', label: 'Traveler Portal' },
      { to: '/portal/vendor', icon: '🏪', label: 'Artisan Vendor Portal' },
      { to: '/portal/admin', icon: '🛡️', label: 'State Trust Admin Console' },
      { to: '/reviews', icon: '⭐', label: 'Traveler Reviews' },
      { to: '/login', icon: '🔑', label: 'Sign In / Switch Role' },
    ],
  },
];

export default function Navbar({
  bookingsCount,
  onOpenBookingModal,
  onOpenWeatherModal,
  onOpenGeoDrawer,
}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout, isLoggedIn } = useAuth();
  const { geo, detectGPS } = useGeo();

  const [sideOpen, setSideOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const navRef = useRef(null);

  useEffect(() => {
    setOpenDropdown(null);
    setSideOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const menuGroups = [
    { id: 'home', label: 'Home', icon: '🏠', to: '/' },
    {
      id: 'dest',
      label: 'Destinations',
      icon: '🏔️',
      items: [
        { to: '/destinations', icon: '🏔️', label: 'All 12 Destinations', desc: 'Char Dham, snow peaks, lakes & bugyals' },
        { to: '/map', icon: '🗺️', label: 'GPS Traffic Map', desc: 'Live highway routes & pins' },
        { to: '/gallery', icon: '📸', label: 'Mountain Gallery', desc: 'Devbhoomi photography' },
      ],
    },
    {
      id: 'dham',
      label: 'Dham & Temples',
      icon: '🛕',
      items: [
        { to: '/temples-history', icon: '🛕', label: 'Temples & Jyotirlingas', desc: 'Ancient shrines & heritage sites' },
        { to: '/events', icon: '🪔', label: 'Live Aarti & Events', desc: 'Ganga Aarti & local festivals' },
        { to: '/guides', icon: '🧭', label: 'Certified Guides', desc: 'NIM mountaineers & native scouts' },
      ],
    },
    {
      id: 'haat',
      label: 'Haat & Culture',
      icon: '🎨',
      items: [
        { to: '/districts-haat', icon: '🛍️', label: '13 Districts Haat', desc: 'Shop authentic village crafts' },
        { to: '/artisans', icon: '🎨', label: 'Master Artisans', desc: 'Aipan, Ringal & Bhotia wool workshops' },
        { to: '/food-shops', icon: '🍲', label: 'Pahadi Food & Sweets', desc: 'Bal Mithai, Singodi & Rasois' },
      ],
    },
    { id: 'map', label: 'GPS Map', icon: '🗺️', to: '/map' },
    { id: 'weather', label: 'Live Weather', icon: '⛅', to: '/weather' },
    {
      id: 'ai',
      label: 'AI Planner',
      icon: '✨',
      items: [
        { to: '/ai-planner', icon: '✨', label: 'Custom Budget AI', desc: 'Feed exact ₹ budget, days & any places' },
        { to: '/personal-suggester', icon: '🎯', label: 'Personal Suggester', desc: 'Mood & group circuit matcher' },
      ],
    },
    { id: 'trips', label: 'My Trips', icon: '🎟️', to: '/my-trips', badge: bookingsCount },
    {
      id: 'portals',
      label: 'Portals',
      icon: '👤',
      items: [
        { to: '/portal/user', icon: '🧳', label: 'Traveler Portal', desc: 'Passes, trips & wishlist' },
        { to: '/portal/vendor', icon: '🎨', label: 'Artisan Vendor Hub', desc: 'Studio products & orders' },
        { to: '/portal/admin', icon: '🛡️', label: 'Trust Admin Console', desc: 'State verification & audits' },
        { to: '/reviews', icon: '⭐', label: 'Traveler Reviews', desc: 'Verified yatri feedback' },
      ],
    },
  ];

  const handleSideNavigate = (to) => {
    setSideOpen(false);
    navigate(to);
  };

  return (
    <>
      <nav
        ref={navRef}
        className="sticky top-0 z-40 bg-[#090F1B]/95 backdrop-blur-xl border-b border-amber-500/20 text-white shadow-2xl transition-all"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <Link to="/" className="cursor-pointer group hover:opacity-95 transition">
              <Logo size="md" />
            </Link>

            <div className="hidden sm:flex items-center gap-2.5">
              <NavbarWeatherPill onOpenWeatherModal={onOpenWeatherModal} />

              {isLoggedIn ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    className="flex items-center gap-2 p-1.5 pr-3 bg-white/10 hover:bg-white/15 rounded-2xl border border-white/15 text-xs transition"
                  >
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-7 h-7 rounded-xl object-cover"
                    />
                    <div className="text-left hidden lg:block">
                      <div className="font-bold text-white text-[11px] truncate max-w-[110px] leading-tight">
                        {currentUser.name.split(' ')[0]}
                      </div>
                      <div className="text-[9px] text-amber-400 uppercase font-semibold">
                        {currentUser.role}
                      </div>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-[#0E1627] border border-amber-500/30 rounded-2xl p-2 shadow-2xl text-xs space-y-1 z-50">
                      <div className="p-2 border-b border-white/10 mb-1">
                        <div className="font-bold text-white">{currentUser.name}</div>
                        <div className="text-slate-400 text-[10px] truncate">{currentUser.email}</div>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                          {currentUser.badge}
                        </span>
                      </div>
                      <Link
                        to="/my-trips"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10"
                      >
                        🎟️ My Booked Trips ({bookingsCount})
                      </Link>
                      {currentUser.role === 'vendor' && (
                        <Link
                          to="/portal/vendor"
                          onClick={() => setUserMenuOpen(false)}
                          className="block px-3 py-2 rounded-xl text-rose-300 hover:text-white hover:bg-white/10"
                        >
                          🎨 Artisan Studio Portal
                        </Link>
                      )}
                      {currentUser.role === 'admin' && (
                        <Link
                          to="/portal/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="block px-3 py-2 rounded-xl text-purple-300 hover:text-white hover:bg-white/10"
                        >
                          🛡️ Trust Admin Console
                        </Link>
                      )}
                      <Link
                        to="/login"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-3 py-2 rounded-xl text-amber-300 hover:text-white hover:bg-white/10"
                      >
                        🔄 Switch Account Role
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-rose-400 hover:bg-rose-950/40 flex items-center gap-1.5 font-bold"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-white/20"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
              )}

              <Link
                to="/districts-haat"
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 rounded-xl text-xs font-extrabold transition shadow-lg shadow-amber-950/40 flex items-center gap-1.5"
              >
                <span>🛍️</span>
                <span className="hidden md:inline">Buy Specialties</span>
              </Link>
              <button
                type="button"
                onClick={() => onOpenBookingModal({})}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-blue-950/40"
              >
                Book Trip
              </button>
            </div>

            <div className="flex sm:hidden items-center gap-2">
              {isLoggedIn ? (
                <Link
                  to="/portal/user"
                  className="p-2 bg-amber-500 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1"
                >
                  <User className="w-4 h-4" />
                </Link>
              ) : (
                <Link to="/login" className="p-2 bg-white/10 text-white rounded-xl text-xs font-bold">
                  <LogIn className="w-4 h-4" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => setSideOpen((prev) => !prev)}
                className="p-2 rounded-xl text-slate-300 hover:bg-white/10"
                title="Open Side Navigation Menu"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Swarg Bhraman-style Categorized Portal Menu Bar */}
        <div className="sn-menubar">
          <div className="sn-menu-inner">
            <div className="sn-menu-list">
              <button
                type="button"
                onClick={() => setSideOpen(true)}
                className="sn-sidebar-open-btn"
                title="Open Side Menu Bar"
              >
                ☰ Menu
              </button>

              {menuGroups.map((g) => {
                if (g.to) {
                  const active = g.to === '/' ? pathname === '/' : pathname.startsWith(g.to);
                  return (
                    <Link
                      key={g.id}
                      to={g.to}
                      className={`sn-menu-btn ${active ? 'sn-menu-active' : ''}`}
                    >
                      <span>{g.icon}</span>
                      <span>{g.label}</span>
                      {g.badge !== undefined && <span className="sn-menu-badge">{g.badge}</span>}
                    </Link>
                  );
                }
                const subActive = g.items.some((it) =>
                  g.id === 'dest' && it.to === '/map'
                    ? false
                    : pathname.startsWith(it.to)
                );
                const isOpen = openDropdown === g.id;
                return (
                  <div
                    key={g.id}
                    className={`sn-menu-item ${isOpen ? 'sn-dd-open' : ''}`}
                    onMouseEnter={() => setOpenDropdown(g.id)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(isOpen ? null : g.id)}
                      className={`sn-menu-btn ${subActive ? 'sn-menu-active' : ''}`}
                    >
                      <span>{g.icon}</span>
                      <span>{g.label}</span>
                      <span className="sn-menu-caret">▾</span>
                    </button>
                    {isOpen && (
                      <div className="sn-menu-dropdown">
                        {g.items.map((it) => (
                          <Link
                            key={it.to}
                            to={it.to}
                            onClick={() => setOpenDropdown(null)}
                            className={`sn-menu-sublink ${pathname.startsWith(it.to) ? 'sn-sub-active' : ''}`}
                          >
                            <span className="sn-menu-sub-icon">{it.icon}</span>
                            <div>
                              <span className="sn-menu-sub-title">{it.label}</span>
                              <span className="sn-menu-sub-desc">{it.desc}</span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenGeoDrawer}
              className="sn-menu-right-tag"
            >
              {geo.lat != null
                ? `📍 ${geo.cityLabel?.split(',')[0] || geo.nearestHub?.name || 'GPS Active'}`
                : '📍 Set Current Location'}
            </button>
          </div>
        </div>
      </nav>

      {/* Left Slide-Out Side Menu Bar */}
      <div
        className={`sn-backdrop ${sideOpen ? 'sn-open' : ''}`}
        onClick={() => setSideOpen(false)}
      />
      <aside className={`sn-side-menu ${sideOpen ? 'sn-open' : ''}`} aria-label="SafarNama Navigation Menu">
        <div className="sn-drawer-header">
          <div>
            <div className="sn-drawer-kicker">🏔️ DEVBHOOMI PORTAL DIRECTORY</div>
            <h3>SafarNama Menu</h3>
          </div>
          <div className="sn-drawer-header-actions">
            <button type="button" onClick={() => setSideOpen(false)} title="Close Menu">
              ✕
            </button>
          </div>
        </div>
        <div className="sn-side-menu-body">
          <div className="sn-side-geo-box">
            <button
              type="button"
              className="sn-side-geo-btn"
              onClick={() => detectGPS({ fallbackToIp: true })}
            >
              {geo.lat != null
                ? `📍 ${geo.label}${geo.localWeather?.temp != null ? ` • ${geo.localWeather.temp}°C` : ''}`
                : '📍 Detect Current Location'}
            </button>
          </div>
          {SIDE_MENU_SECTIONS.map((sec) => (
            <div key={sec.title} className="sn-side-section">
              <div className="sn-side-sec-title">{sec.title}</div>
              <div className="sn-side-links">
                {sec.items.map((it) => {
                  const active = it.to === '/' ? pathname === '/' : pathname.startsWith(it.to);
                  return (
                    <button
                      key={it.to}
                      type="button"
                      className={`sn-side-link ${active ? 'sn-side-active' : ''}`}
                      onClick={() => handleSideNavigate(it.to)}
                    >
                      <span>{it.icon}</span>
                      <span>{it.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}
