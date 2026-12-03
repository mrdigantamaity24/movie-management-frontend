import { useMemo, useState } from 'react';
import { Check, Search, XCircle } from 'lucide-react';
import { useMovieData } from '../context/MovieDataContext';
import { usePermissions } from '../hooks/usePermissions';

const STATUS_OPTIONS = ['All', 'Confirmed', 'Pending', 'Cancelled'];

export default function BookingsPage() {
  const { bookings, updateBookingStatus } = useMovieData();
  const { hasPermission } = usePermissions();
  const canManage = hasPermission('bookings.manage');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        b.id.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.movieTitle.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ticket Bookings</h1>
          <p className="page-description">
            Review customer reservations, confirm pending tickets, or handle cancellations.
          </p>
        </div>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {STATUS_OPTIONS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className="btn btn-sm"
                style={{
                  backgroundColor:
                    statusFilter === status ? 'var(--crimson-600)' : 'var(--slate-100)',
                  color: statusFilter === status ? '#FFFFFF' : 'var(--slate-700)',
                }}
              >
                {status}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', width: 260 }}>
            <Search
              size={15}
              color="#94A3B8"
              style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="search"
              className="form-input"
              placeholder="Search booking ID, name, movie..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: 32, paddingTop: 7, paddingBottom: 7 }}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Movie &amp; Screen</th>
                <th>Seats</th>
                <th>Total</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Manage</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id}>
                  <td style={{ fontWeight: 700, color: 'var(--slate-900)' }}>{b.id}</td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--slate-900)' }}>{b.customerName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
                      {b.customerEmail}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{b.movieTitle}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>
                      {b.screen} • {b.showtime}
                    </div>
                  </td>
                  <td>
                    <div>{b.seats}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
                      {b.ticketCount} {b.ticketCount === 1 ? 'ticket' : 'tickets'}
                    </div>
                  </td>
                  <td style={{ fontWeight: 700 }}>${b.amount.toFixed(2)}</td>
                  <td>
                    <span
                      className={`badge ${
                        b.status === 'Confirmed'
                          ? 'badge-success'
                          : b.status === 'Pending'
                          ? 'badge-warning'
                          : 'badge-danger'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    {canManage ? (
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        {b.status !== 'Confirmed' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => updateBookingStatus(b.id, 'Confirmed')}
                          >
                            <Check size={14} color="var(--emerald-600)" />
                            Confirm
                          </button>
                        )}
                        {b.status !== 'Cancelled' && (
                          <button
                            type="button"
                            className="btn btn-soft-danger btn-sm"
                            onClick={() => updateBookingStatus(b.id, 'Cancelled')}
                          >
                            <XCircle size={14} />
                            Cancel
                          </button>
                        )}
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>View only</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
