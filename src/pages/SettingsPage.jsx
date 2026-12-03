import { useState } from 'react';
import { KeyRound, Moon, Save, Shield, Sun, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMovieData } from '../context/MovieDataContext';
import { useTheme } from '../context/ThemeContext';

const AVATAR_COLORS = ['#DC2626', '#2563EB', '#059669', '#7C3AED', '#D97706'];

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const { notify } = useMovieData();
  const { theme, setTheme } = useTheme();

  // Profile form state
  const [name, setName] = useState(user?.name || 'Alex Rivera');
  const [title, setTitle] = useState(user?.title || 'Theater Owner & Super Admin');
  const [phone, setPhone] = useState(user?.phone || '+1 (415) 890-4420');
  const [bio, setBio] = useState(
    user?.bio || 'Overseeing daily cinema operations, scheduling, and box office analytics.'
  );
  const [avatarColor, setAvatarColor] = useState(user?.avatarColor || '#DC2626');

  // Password form state
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState('');
  const [twoFactor, setTwoFactor] = useState(true);

  // Preferences state
  const [autoArchive, setAutoArchive] = useState(true);
  const [bookingAlerts, setBookingAlerts] = useState(true);

  const initials = (name || 'AR')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({
      name: name.trim(),
      title: title.trim(),
      phone: phone.trim(),
      bio: bio.trim(),
      avatarColor,
    });
    notify('Profile details updated.');
  };

  const handleUpdatePassword = (e) => {
    e.preventDefault();
    setPassError('');
    if (!currentPass || !newPass) {
      setPassError('Please fill in your current and new password.');
      return;
    }
    if (newPass.length < 6) {
      setPassError('New password must be at least 6 characters.');
      return;
    }
    if (newPass !== confirmPass) {
      setPassError('New password and confirmation do not match.');
      return;
    }
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    notify('Administrator password updated.');
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile &amp; Settings</h1>
          <p className="page-description">
            Manage your administrator profile, account security, and console preferences.
          </p>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: 20,
        }}
      >
        {/* Profile Management */}
        <form onSubmit={handleSaveProfile} className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Profile Management</h2>
              <p className="card-subtitle">Personal identity &amp; contact details</p>
            </div>
            <User size={18} color="var(--crimson-600)" />
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: '50%',
                  backgroundColor: avatarColor,
                  color: '#FFFFFF',
                  fontSize: '1.15rem',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {initials}
              </div>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--slate-700)', marginBottom: 6 }}>
                  Avatar Accent
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {AVATAR_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAvatarColor(c)}
                      aria-label={`Select color ${c}`}
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        backgroundColor: c,
                        border: avatarColor === c ? '2px solid var(--slate-900)' : '2px solid transparent',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                required
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Job Title</label>
                <input
                  className="form-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Admin Email</label>
              <input
                className="form-input"
                value={user?.email || 'admin@cineops.io'}
                disabled
                style={{ backgroundColor: 'var(--slate-50)', color: 'var(--slate-500)' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Bio / Notes</label>
              <textarea
                rows={2}
                className="form-textarea"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <div>
              <button type="submit" className="btn btn-primary">
                <Save size={16} />
                Save Profile
              </button>
            </div>
          </div>
        </form>

        {/* Security & Password */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <form onSubmit={handleUpdatePassword} className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Security &amp; Password</h2>
                <p className="card-subtitle">Update credentials and 2FA protection</p>
              </div>
              <KeyRound size={18} color="var(--crimson-600)" />
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {passError && (
                <div
                  role="alert"
                  style={{
                    padding: '9px 12px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--crimson-50)',
                    color: 'var(--crimson-600)',
                    fontSize: '0.82rem',
                    fontWeight: 500,
                  }}
                >
                  {passError}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Enter current password"
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="Min 6 characters"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="Re-enter password"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={twoFactor}
                    onChange={(e) => {
                      setTwoFactor(e.target.checked);
                      notify(e.target.checked ? '2FA enabled.' : '2FA disabled.', 'info');
                    }}
                    style={{ width: 16, height: 16, accentColor: 'var(--crimson-600)' }}
                  />
                  Two-factor authentication (2FA)
                </label>

                <button type="submit" className="btn btn-secondary btn-sm">
                  Update Password
                </button>
              </div>
            </div>
          </form>

          {/* Preferences & Appearance */}
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">System &amp; Appearance</h2>
                <p className="card-subtitle">Theme and console behavior</p>
              </div>
              <Shield size={18} color="var(--crimson-600)" />
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Appearance Theme</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>
                    Switch between Crisp White and Dark Cinema mode.
                  </div>
                </div>
                <div style={{ display: 'inline-flex', gap: 6 }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${theme === 'light' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => {
                      setTheme('light');
                      notify('Switched to Light mode.');
                    }}
                  >
                    <Sun size={14} />
                    Light
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => {
                      setTheme('dark');
                      notify('Switched to Dark mode.');
                    }}
                  >
                    <Moon size={14} />
                    Dark
                  </button>
                </div>
              </div>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  cursor: 'pointer',
                  paddingTop: 12,
                  borderTop: '1px solid var(--slate-100)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Auto-archive ended runs</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>
                    Move movies to Archived when no active showtimes remain.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={autoArchive}
                  onChange={(e) => {
                    setAutoArchive(e.target.checked);
                    notify('Preference updated.');
                  }}
                  style={{ width: 18, height: 18, accentColor: 'var(--crimson-600)' }}
                />
              </label>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  cursor: 'pointer',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Booking status notifications</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>
                    Show toast confirmations when updating tickets or schedules.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={bookingAlerts}
                  onChange={(e) => {
                    setBookingAlerts(e.target.checked);
                    notify('Notification preference updated.');
                  }}
                  style={{ width: 18, height: 18, accentColor: 'var(--crimson-600)' }}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
