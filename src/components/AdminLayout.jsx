import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarClock,
  Clapperboard,
  Film,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Tags,
  Ticket,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMovieData } from '../context/MovieDataContext';
import { useTheme } from '../context/ThemeContext';
import { usePermissions } from '../hooks/usePermissions';

const MANAGEMENT_NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/movies', label: 'Movies Catalog', icon: Film, permission: 'movies.view' },
  { to: '/showtimes', label: 'Screens & Showtimes', icon: CalendarClock, permission: 'showtimes.view' },
  { to: '/genres', label: 'Genres & Tags', icon: Tags, permission: 'genres.view' },
  { to: '/bookings', label: 'Ticket Bookings', icon: Ticket, permission: 'bookings.view' },
  { to: '/theater', label: 'My Theater', icon: Building2, permission: 'theater.view' },
];

const SYSTEM_NAV = [
  { to: '/roles', label: 'Roles & Permissions', icon: ShieldCheck, permission: 'roles.view' },
  { to: '/settings', label: 'Profile & Settings', icon: Settings, permission: 'settings.manage' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { theater } = useMovieData();
  const { theme, toggleTheme } = useTheme();
  const { activeRole, hasPermission } = usePermissions();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (quickSearch.trim()) {
      navigate(`/movies?q=${encodeURIComponent(quickSearch.trim())}`);
      setQuickSearch('');
    }
  };

  const initials = (user?.name || 'AR')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const visibleManagement = MANAGEMENT_NAV.filter((item) => hasPermission(item.permission));
  const visibleSystem = SYSTEM_NAV.filter((item) => hasPermission(item.permission));

  return (
    <div className="admin-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Clapperboard size={19} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--slate-900)' }}>
              CineOps
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--slate-400)', fontWeight: 500 }}>
              Admin Console
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon mobile-menu-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          <div className="nav-section-label">Management</div>
          {visibleManagement.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {visibleSystem.length > 0 && (
            <>
              <div className="nav-section-label" style={{ marginTop: 12 }}>
                Access &amp; System
              </div>
              {visibleSystem.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <Link
            to="/settings"
            onClick={() => setSidebarOpen(false)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 10px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--slate-50)',
              marginBottom: 8,
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                backgroundColor: user?.avatarColor || 'var(--crimson-600)',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: 'var(--slate-900)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user?.name || 'Admin'}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--slate-500)' }}>
                {activeRole?.name || user?.role || 'Super Admin'}
              </div>
            </div>
          </Link>

          <button
            type="button"
            className="btn btn-soft-danger"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
            <button
              type="button"
              className="btn btn-ghost btn-icon mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>

            <form
              onSubmit={handleSearchSubmit}
              style={{ position: 'relative', maxWidth: 360, width: '100%' }}
            >
              <Search
                size={16}
                color="#94A3B8"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="search"
                className="form-input"
                placeholder="Search movies by title, director, or genre..."
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                style={{
                  paddingLeft: 36,
                  paddingTop: 8,
                  paddingBottom: 8,
                  backgroundColor: 'var(--slate-50)',
                }}
              />
            </form>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link
              to="/theater"
              className="badge badge-danger"
              style={{ padding: '6px 12px', fontSize: '0.76rem' }}
            >
              <Building2 size={13} />
              {theater.name}
            </Link>

            <button
              type="button"
              className="btn btn-secondary btn-icon"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={17} color="#FBBF24" /> : <Moon size={17} />}
            </button>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
