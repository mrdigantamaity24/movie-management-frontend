import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarClock,
  DollarSign,
  Film,
  Plus,
  Star,
  Ticket,
  TrendingUp,
} from 'lucide-react';
import { useMovieData } from '../context/MovieDataContext';
import { WEEKLY_REVENUE } from '../data/mockData';
import { usePermissions } from '../hooks/usePermissions';

function formatCurrency(val) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(val);
}

export default function DashboardPage() {
  const { movies, showtimes, bookings } = useMovieData();
  const { hasPermission } = usePermissions();
  const [chartMetric, setChartMetric] = useState('revenue');

  const nowShowingCount = movies.filter((m) => m.status === 'Now Showing').length;
  const totalBoxOffice = movies.reduce((sum, m) => sum + (m.boxOffice || 0), 0);
  const confirmedBookings = bookings.filter((b) => b.status === 'Confirmed').length;

  const maxChartVal = Math.max(
    ...WEEKLY_REVENUE.map((d) => (chartMetric === 'revenue' ? d.revenue : d.tickets))
  );

  const topMovies = [...movies]
    .filter((m) => m.boxOffice > 0)
    .sort((a, b) => b.boxOffice - a.boxOffice)
    .slice(0, 4);

  const kpis = [
    {
      label: 'Total Movies',
      value: movies.length,
      sub: `${nowShowingCount} Now Showing`,
      icon: Film,
      accentBg: 'var(--crimson-50)',
      accentColor: 'var(--crimson-600)',
    },
    {
      label: 'Active Showtimes',
      value: showtimes.length,
      sub: 'Across 4 auditoriums',
      icon: CalendarClock,
      accentBg: '#EFF6FF',
      accentColor: '#2563EB',
    },
    {
      label: 'Box Office Gross',
      value: formatCurrency(totalBoxOffice),
      sub: '+14.2% vs last month',
      icon: DollarSign,
      accentBg: 'var(--emerald-50)',
      accentColor: 'var(--emerald-600)',
    },
    {
      label: 'Ticket Bookings',
      value: bookings.length,
      sub: `${confirmedBookings} confirmed today`,
      icon: Ticket,
      accentBg: 'var(--amber-50)',
      accentColor: 'var(--amber-600)',
    },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-description">
            Monitor box office performance, active screenings, and ticket reservations.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {hasPermission('showtimes.manage') && (
            <Link to="/showtimes" className="btn btn-secondary">
              <CalendarClock size={16} />
              Schedule Showtime
            </Link>
          )}
          {hasPermission('movies.create') && (
            <Link to="/movies?add=1" className="btn btn-primary">
              <Plus size={16} />
              Add New Movie
            </Link>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--slate-500)' }}>
                  {kpi.label}
                </span>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    backgroundColor: kpi.accentBg,
                    color: kpi.accentColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={19} />
                </div>
              </div>
              <div
                className="font-display"
                style={{
                  fontSize: '1.65rem',
                  fontWeight: 800,
                  color: 'var(--slate-900)',
                  marginTop: 12,
                }}
              >
                {kpi.value}
              </div>
              <div
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--slate-500)',
                  marginTop: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <TrendingUp size={13} color="var(--emerald-600)" />
                {kpi.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart + Top Movies */}
      <div className="dashboard-split">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Weekly Performance</h2>
              <p className="card-subtitle">7-day box office revenue &amp; ticket volume</p>
            </div>
            <div
              style={{
                display: 'inline-flex',
                backgroundColor: 'var(--slate-100)',
                padding: 3,
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <button
                type="button"
                onClick={() => setChartMetric('revenue')}
                className="btn btn-sm"
                style={{
                  backgroundColor: chartMetric === 'revenue' ? 'var(--surface)' : 'transparent',
                  color: chartMetric === 'revenue' ? 'var(--crimson-600)' : 'var(--slate-600)',
                  boxShadow: chartMetric === 'revenue' ? 'var(--shadow-sm)' : 'none',
                }}
              >
                Revenue
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('tickets')}
                className="btn btn-sm"
                style={{
                  backgroundColor: chartMetric === 'tickets' ? 'var(--surface)' : 'transparent',
                  color: chartMetric === 'tickets' ? 'var(--crimson-600)' : 'var(--slate-600)',
                  boxShadow: chartMetric === 'tickets' ? 'var(--shadow-sm)' : 'none',
                }}
              >
                Tickets
              </button>
            </div>
          </div>

          <div className="card-body">
            <div
              style={{
                height: 230,
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: 12,
                alignItems: 'end',
                paddingTop: 18,
              }}
            >
              {WEEKLY_REVENUE.map((item) => {
                const rawVal = chartMetric === 'revenue' ? item.revenue : item.tickets;
                const heightPct = Math.max(12, Math.round((rawVal / maxChartVal) * 100));
                const formatted =
                  chartMetric === 'revenue'
                    ? `$${(rawVal / 1000).toFixed(1)}k`
                    : `${rawVal}`;

                return (
                  <div
                    key={item.day}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      height: '100%',
                      justifyContent: 'flex-end',
                      gap: 8,
                    }}
                  >
                    <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--slate-600)' }}>
                      {formatted}
                    </span>
                    <div
                      style={{
                        width: '100%',
                        maxWidth: 44,
                        height: `${heightPct}%`,
                        borderRadius: '8px 8px 4px 4px',
                        background:
                          item.day === 'Sat'
                            ? 'linear-gradient(180deg, #DC2626 0%, #991B1B 100%)'
                            : 'linear-gradient(180deg, #FCA5A5 0%, #EF4444 100%)',
                        transition: 'height 0.25s ease',
                      }}
                    />
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--slate-500)' }}>
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Top Performing Movies */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Top Box Office</h2>
              <p className="card-subtitle">Highest grossing titles in catalog</p>
            </div>
            <Link
              to="/movies"
              style={{
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--crimson-600)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
              }}
            >
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {topMovies.map((movie, idx) => (
              <div
                key={movie.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  paddingBottom: idx < topMovies.length - 1 ? 12 : 0,
                  borderBottom: idx < topMovies.length - 1 ? '1px solid var(--slate-100)' : 'none',
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 54,
                    borderRadius: 8,
                    background: movie.posterGradient,
                    color: '#FFFFFF',
                    fontWeight: 800,
                    fontSize: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  #{idx + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      color: 'var(--slate-900)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {movie.title}
                  </div>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--slate-500)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      marginTop: 2,
                    }}
                  >
                    <span>{movie.genre}</span>
                    <span>•</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <Star size={12} fill="#F59E0B" color="#F59E0B" />
                      {movie.rating}
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--slate-900)' }}>
                    {formatCurrency(movie.boxOffice)}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--slate-400)' }}>Gross</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Ticket Bookings</h2>
            <p className="card-subtitle">Latest reservations across all screens</p>
          </div>
          <Link to="/bookings" className="btn btn-secondary btn-sm">
            Manage Bookings
          </Link>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Movie</th>
                <th>Screen &amp; Time</th>
                <th>Seats</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.slice(0, 5).map((b) => (
                <tr key={b.id}>
                  <td style={{ fontWeight: 700, color: 'var(--slate-900)' }}>{b.id}</td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--slate-900)' }}>{b.customerName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>{b.bookedAt}</div>
                  </td>
                  <td style={{ fontWeight: 500 }}>{b.movieTitle}</td>
                  <td>
                    <div>{b.screen}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>{b.showtime}</div>
                  </td>
                  <td>{b.seats}</td>
                  <td style={{ fontWeight: 600 }}>${b.amount.toFixed(2)}</td>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
