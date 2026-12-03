import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Clapperboard, Eye, EyeOff, Lock, Mail, Moon, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email, password, remember });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('admin@cineops.io');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="login-shell">
      {/* Left Brand / Cinema Hero Panel */}
      <div className="login-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, zIndex: 1 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: 'rgba(255, 255, 255, 0.16)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(255,255,255,0.22)',
            }}
          >
            <Clapperboard size={22} color="#FFFFFF" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em' }}>
              CineOps
            </div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.75)' }}>
              Movie Management Console
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 460, zIndex: 1 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 12px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.2)',
              fontSize: '0.78rem',
              fontWeight: 600,
              marginBottom: 20,
            }}
          >
            <ShieldCheck size={15} />
            Authorized Personnel Only
          </div>
          <h1
            className="font-display"
            style={{ fontSize: '2.35rem', lineHeight: 1.15, fontWeight: 800, marginBottom: 16 }}
          >
            Command every screen, showtime, and release.
          </h1>
          <p style={{ fontSize: '0.975rem', color: 'rgba(255,255,255,0.82)', lineHeight: 1.65 }}>
            Centralized operations dashboard for managing your movie catalog, auditorium schedules,
            box office performance, and customer bookings in real time.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
            paddingTop: 24,
            borderTop: '1px solid rgba(255,255,255,0.16)',
            zIndex: 1,
          }}
        >
          <div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>4K / IMAX</div>
            <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.72)' }}>
              Multi-screen sync
            </div>
          </div>
          <div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>Live KPIs</div>
            <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.72)' }}>
              Box office insights
            </div>
          </div>
          <div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>Role-Gated</div>
            <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.72)' }}>
              Admin-only access
            </div>
          </div>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="login-form-pane" style={{ position: 'relative' }}>
        <button
          type="button"
          className="btn btn-secondary btn-icon"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          style={{ position: 'absolute', top: 20, right: 20 }}
        >
          {theme === 'dark' ? <Sun size={17} color="#FBBF24" /> : <Moon size={17} />}
        </button>
        <div className="login-box">
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                color: 'var(--crimson-600)',
                fontWeight: 700,
                fontSize: '0.8rem',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: 8,
              }}
            >
              <Lock size={14} />
              Admin Portal
            </div>
            <h2
              className="font-display"
              style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--slate-900)' }}
            >
              Sign in to CineOps
            </h2>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', marginTop: 6 }}>
              Enter your administrator credentials to access the management dashboard.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                padding: '11px 14px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--crimson-50)',
                border: '1px solid var(--crimson-200)',
                color: 'var(--crimson-700)',
                fontSize: '0.84rem',
                fontWeight: 500,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="admin-email">
                Admin Email
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={17}
                  color="#94A3B8"
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  id="admin-email"
                  type="email"
                  className="form-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="admin@cineops.io"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="admin-password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={17}
                  color="#94A3B8"
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  style={{ paddingLeft: 38, paddingRight: 40 }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: '#64748B',
                    cursor: 'pointer',
                    display: 'flex',
                    padding: 4,
                  }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.84rem',
                  color: 'var(--slate-600)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  style={{ accentColor: 'var(--crimson-600)', width: 15, height: 15 }}
                />
                Keep me signed in
              </label>
              <span style={{ fontSize: '0.78rem', color: 'var(--slate-400)' }}>
                Invite-only access
              </span>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px 16px', fontSize: '0.925rem' }}
              disabled={submitting}
            >
              {submitting ? 'Verifying session...' : 'Sign In to Dashboard'}
            </button>
          </form>

          {/* Demo Credentials Helper Card */}
          <div
            style={{
              padding: 14,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--slate-50)',
              border: '1px dashed var(--slate-300)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ fontSize: '0.8rem', color: 'var(--slate-600)' }}>
              <div style={{ fontWeight: 700, color: 'var(--slate-800)', marginBottom: 2 }}>
                Demo Admin Access
              </div>
              <div>
                Email: <code>admin@cineops.io</code>
              </div>
              <div>
                Pass: <code>admin123</code>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={fillDemoCredentials}
            >
              <Sparkles size={14} color="var(--crimson-600)" />
              Auto-Fill
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
