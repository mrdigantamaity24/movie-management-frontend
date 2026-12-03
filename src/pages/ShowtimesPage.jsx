import { useState } from 'react';
import { CalendarClock, Monitor, Plus, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import { useMovieData } from '../context/MovieDataContext';
import { usePermissions } from '../hooks/usePermissions';

export default function ShowtimesPage() {
  const { movies, showtimes, screens, addShowtime, deleteShowtime } = useMovieData();
  const { hasPermission } = usePermissions();
  const canManage = hasPermission('showtimes.manage');
  const [screenFilter, setScreenFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [formState, setFormState] = useState({
    movieId: movies[0]?.id || '',
    screen: screens[0]?.name || 'IMAX Hall 1',
    date: '2026-12-03',
    time: '18:30',
    price: 18,
  });

  const filtered = showtimes.filter(
    (s) => screenFilter === 'All' || s.screen === screenFilter
  );

  const handleAdd = (e) => {
    e.preventDefault();
    if (!formState.movieId) return;
    addShowtime(formState);
    setModalOpen(false);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Screens &amp; Showtimes</h1>
          <p className="page-description">
            Schedule screenings across auditoriums and monitor seat occupancy.
          </p>
        </div>
        {canManage && (
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            Schedule Showtime
          </button>
        )}
      </div>

      {/* Screen Summary Cards */}
      <div className="kpi-grid">
        {screens.map((scr) => {
          const count = showtimes.filter((s) => s.screen === scr.name).length;
          const active = screenFilter === scr.name;
          return (
            <button
              key={scr.id}
              type="button"
              onClick={() => setScreenFilter(active ? 'All' : scr.name)}
              className="card"
              style={{
                padding: 18,
                textAlign: 'left',
                cursor: 'pointer',
                borderColor: active ? 'var(--crimson-600)' : 'var(--border)',
                backgroundColor: active ? 'var(--crimson-50)' : 'var(--surface)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, color: 'var(--slate-900)', fontSize: '0.95rem' }}>
                  {scr.name}
                </span>
                <Monitor size={17} color={active ? 'var(--crimson-600)' : 'var(--slate-400)'} />
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)', marginTop: 4 }}>
                {scr.format} • {scr.capacity} seats
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: 'var(--crimson-600)',
                }}
              >
                {count} scheduled {count === 1 ? 'show' : 'shows'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Showtimes Table */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CalendarClock size={18} color="var(--crimson-600)" />
            <h2 className="card-title">
              {screenFilter === 'All' ? 'All Scheduled Showtimes' : `${screenFilter} Schedule`}
            </h2>
          </div>
          {screenFilter !== 'All' && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setScreenFilter('All')}
            >
              Show All Screens
            </button>
          )}
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Movie</th>
                <th>Screen</th>
                <th>Date &amp; Time</th>
                <th>Ticket Price</th>
                <th>Occupancy</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const pct = Math.round((s.bookedSeats / s.totalSeats) * 100);
                return (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 700, color: 'var(--slate-900)' }}>{s.movieTitle}</td>
                    <td>{s.screen}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{s.time}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>{s.date}</div>
                    </td>
                    <td style={{ fontWeight: 600 }}>${s.price.toFixed(2)}</td>
                    <td style={{ minWidth: 170 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '0.75rem',
                          marginBottom: 4,
                        }}
                      >
                        <span>
                          {s.bookedSeats}/{s.totalSeats} seats
                        </span>
                        <strong>{pct}%</strong>
                      </div>
                      <div
                        style={{
                          height: 7,
                          borderRadius: 999,
                          backgroundColor: 'var(--slate-100)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            backgroundColor:
                              pct > 85 ? 'var(--crimson-600)' : 'var(--emerald-600)',
                          }}
                        />
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {canManage ? (
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          style={{ color: 'var(--crimson-600)' }}
                          onClick={() => deleteShowtime(s.id)}
                          aria-label="Remove showtime"
                        >
                          <Trash2 size={15} />
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>View only</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Showtime Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule New Showtime"
        maxWidth={460}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="showtime-form" className="btn btn-primary">
              Add Showtime
            </button>
          </>
        }
      >
        <form id="showtime-form" onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Select Movie</label>
            <select
              className="form-select"
              value={formState.movieId}
              onChange={(e) => setFormState({ ...formState, movieId: e.target.value })}
            >
              {movies.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.status})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Auditorium / Screen</label>
            <select
              className="form-select"
              value={formState.screen}
              onChange={(e) => setFormState({ ...formState, screen: e.target.value })}
            >
              {screens.map((scr) => (
                <option key={scr.id} value={scr.name}>
                  {scr.name} — {scr.capacity} seats
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                type="date"
                className="form-input"
                value={formState.date}
                onChange={(e) => setFormState({ ...formState, date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Start Time</label>
              <input
                type="time"
                className="form-input"
                value={formState.time}
                onChange={(e) => setFormState({ ...formState, time: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Ticket Price ($)</label>
            <input
              type="number"
              step="0.5"
              min="5"
              className="form-input"
              value={formState.price}
              onChange={(e) => setFormState({ ...formState, price: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
