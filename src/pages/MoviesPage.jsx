import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Clock,
  Edit3,
  Eye,
  Film,
  LayoutGrid,
  List,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import Modal from '../components/Modal';
import { useMovieData } from '../context/MovieDataContext';
import { usePermissions } from '../hooks/usePermissions';

const EMPTY_FORM = {
  title: '',
  genre: 'Action',
  director: '',
  duration: 125,
  rating: 8.0,
  certificate: 'PG-13',
  language: 'English',
  releaseDate: '2026-12-15',
  status: 'Now Showing',
  boxOffice: 0,
  cast: '',
  synopsis: '',
};

const STATUS_TABS = ['All', 'Now Showing', 'Coming Soon', 'Archived'];

function statusBadgeClass(status) {
  if (status === 'Now Showing') return 'badge-success';
  if (status === 'Coming Soon') return 'badge-warning';
  return 'badge-neutral';
}

export default function MoviesPage() {
  const { movies, genres, addMovie, updateMovie, deleteMovie } = useMovieData();
  const { hasPermission } = usePermissions();
  const canCreate = hasPermission('movies.create');
  const canEdit = hasPermission('movies.edit');
  const canDelete = hasPermission('movies.delete');
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState('All');
  const [genreFilter, setGenreFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid');

  const [formOpen, setFormOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);

  const [detailMovie, setDetailMovie] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) setSearch(q);
    if (searchParams.get('add') === '1') {
      setEditingMovie(null);
      setFormState(EMPTY_FORM);
      setFormOpen(true);
      searchParams.delete('add');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const filteredMovies = useMemo(() => {
    return movies.filter((m) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.director.toLowerCase().includes(q) ||
        m.genre.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
      const matchesGenre = genreFilter === 'All' || m.genre === genreFilter;
      return matchesSearch && matchesStatus && matchesGenre;
    });
  }, [movies, search, statusFilter, genreFilter]);

  const openAddModal = () => {
    setEditingMovie(null);
    setFormState(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEditModal = (movie) => {
    setEditingMovie(movie);
    setFormState({
      title: movie.title,
      genre: movie.genre,
      director: movie.director,
      duration: movie.duration,
      rating: movie.rating,
      certificate: movie.certificate,
      language: movie.language,
      releaseDate: movie.releaseDate,
      status: movie.status,
      boxOffice: movie.boxOffice,
      cast: movie.cast,
      synopsis: movie.synopsis,
    });
    setFormOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.director.trim()) return;
    if (editingMovie) {
      updateMovie(editingMovie.id, formState);
    } else {
      addMovie(formState);
    }
    setFormOpen(false);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Movies Catalog</h1>
          <p className="page-description">
            Add, edit, organize, and publish movies across your theater network.
          </p>
        </div>
        {canCreate && (
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            <Plus size={16} />
            Add Movie
          </button>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="card" style={{ padding: 16 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className="btn btn-sm"
                  style={{
                    backgroundColor: active ? 'var(--crimson-600)' : 'var(--slate-100)',
                    color: active ? '#FFFFFF' : 'var(--slate-700)',
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: 220 }}>
              <Search
                size={15}
                color="#94A3B8"
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="search"
                className="form-input"
                placeholder="Filter titles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: 32, paddingTop: 7, paddingBottom: 7 }}
              />
            </div>

            <select
              className="form-select"
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              style={{ width: 150, paddingTop: 7, paddingBottom: 7 }}
              aria-label="Filter by genre"
            >
              <option value="All">All Genres</option>
              {genres.map((g) => (
                <option key={g.id} value={g.name}>
                  {g.name}
                </option>
              ))}
            </select>

            <div
              style={{
                display: 'inline-flex',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden',
              }}
            >
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                style={{
                  borderRadius: 0,
                  backgroundColor: viewMode === 'grid' ? 'var(--crimson-50)' : 'transparent',
                  color: viewMode === 'grid' ? 'var(--crimson-600)' : 'var(--slate-500)',
                }}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                style={{
                  borderRadius: 0,
                  backgroundColor: viewMode === 'table' ? 'var(--crimson-50)' : 'transparent',
                  color: viewMode === 'table' ? 'var(--crimson-600)' : 'var(--slate-500)',
                }}
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredMovies.length === 0 ? (
        <div className="card" style={{ padding: 48, textAlign: 'center' }}>
          <Film size={36} color="var(--slate-400)" style={{ marginBottom: 12 }} />
          <h3 className="card-title">No movies match your filters</h3>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.875rem', marginTop: 6 }}>
            Try adjusting your search query or add a new movie to the catalog.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="movies-grid">
          {filteredMovies.map((movie) => (
            <div
              key={movie.id}
              className="card"
              style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
            >
              <div
                style={{
                  height: 155,
                  background: movie.posterGradient,
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  color: '#FFFFFF',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      padding: '3px 9px',
                      borderRadius: 999,
                      background: 'rgba(255,255,255,0.2)',
                      backdropFilter: 'blur(4px)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                    }}
                  >
                    {movie.certificate}
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      background: 'rgba(15, 23, 42, 0.55)',
                      padding: '3px 8px',
                      borderRadius: 999,
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    <Star size={12} fill="#FBBF24" color="#FBBF24" />
                    {movie.rating}
                  </span>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', opacity: 0.85, fontWeight: 600 }}>
                    {movie.genre}
                  </div>
                  <h3
                    className="font-display"
                    style={{ fontSize: '1.15rem', fontWeight: 800, lineHeight: 1.2, marginTop: 2 }}
                  >
                    {movie.title}
                  </h3>
                </div>
              </div>

              <div
                style={{
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  flex: 1,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`badge ${statusBadgeClass(movie.status)}`}>{movie.status}</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: '0.78rem',
                      color: 'var(--slate-500)',
                    }}
                  >
                    <Clock size={13} />
                    {movie.duration} min
                  </span>
                </div>

                <div style={{ fontSize: '0.82rem', color: 'var(--slate-600)' }}>
                  Directed by <strong style={{ color: 'var(--slate-800)' }}>{movie.director}</strong>
                </div>

                <p
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--slate-500)',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    flex: 1,
                  }}
                >
                  {movie.synopsis}
                </p>

                <div
                  style={{
                    display: 'flex',
                    gap: 8,
                    paddingTop: 10,
                    borderTop: '1px solid var(--slate-100)',
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setDetailMovie(movie)}
                  >
                    <Eye size={14} />
                    Details
                  </button>
                  {canEdit && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm btn-icon"
                      onClick={() => openEditModal(movie)}
                      aria-label={`Edit ${movie.title}`}
                    >
                      <Edit3 size={14} />
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      className="btn btn-soft-danger btn-sm btn-icon"
                      onClick={() => setDeleteTarget(movie)}
                      aria-label={`Delete ${movie.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Movie</th>
                  <th>Genre</th>
                  <th>Director</th>
                  <th>Duration</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMovies.map((movie) => (
                  <tr key={movie.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--slate-900)' }}>{movie.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
                        {movie.certificate} • {movie.language}
                      </div>
                    </td>
                    <td>{movie.genre}</td>
                    <td>{movie.director}</td>
                    <td>{movie.duration} min</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                        <Star size={13} fill="#F59E0B" color="#F59E0B" />
                        {movie.rating}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${statusBadgeClass(movie.status)}`}>{movie.status}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          onClick={() => setDetailMovie(movie)}
                          aria-label="View details"
                        >
                          <Eye size={15} />
                        </button>
                        {canEdit && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon"
                            onClick={() => openEditModal(movie)}
                            aria-label="Edit movie"
                          >
                            <Edit3 size={15} />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon"
                            style={{ color: 'var(--crimson-600)' }}
                            onClick={() => setDeleteTarget(movie)}
                            aria-label="Delete movie"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Movie Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingMovie ? `Edit "${editingMovie.title}"` : 'Add New Movie'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="movie-form" className="btn btn-primary">
              {editingMovie ? 'Save Changes' : 'Create Movie'}
            </button>
          </>
        }
      >
        <form
          id="movie-form"
          onSubmit={handleSave}
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}
        >
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Movie Title *</label>
            <input
              required
              className="form-input"
              placeholder="e.g. Midnight Protocol"
              value={formState.title}
              onChange={(e) => setFormState({ ...formState, title: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Genre</label>
            <select
              className="form-select"
              value={formState.genre}
              onChange={(e) => setFormState({ ...formState, genre: e.target.value })}
            >
              {genres.map((g) => (
                <option key={g.id} value={g.name}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={formState.status}
              onChange={(e) => setFormState({ ...formState, status: e.target.value })}
            >
              <option value="Now Showing">Now Showing</option>
              <option value="Coming Soon">Coming Soon</option>
              <option value="Archived">Archived</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Director *</label>
            <input
              required
              className="form-input"
              placeholder="Director name"
              value={formState.director}
              onChange={(e) => setFormState({ ...formState, director: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Release Date</label>
            <input
              type="date"
              className="form-input"
              value={formState.releaseDate}
              onChange={(e) => setFormState({ ...formState, releaseDate: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Duration (mins)</label>
            <input
              type="number"
              min="30"
              max="300"
              className="form-input"
              value={formState.duration}
              onChange={(e) => setFormState({ ...formState, duration: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Rating (0 - 10)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              className="form-input"
              value={formState.rating}
              onChange={(e) => setFormState({ ...formState, rating: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Certificate</label>
            <select
              className="form-select"
              value={formState.certificate}
              onChange={(e) => setFormState({ ...formState, certificate: e.target.value })}
            >
              <option value="G">G</option>
              <option value="PG">PG</option>
              <option value="PG-13">PG-13</option>
              <option value="R">R</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Language</label>
            <input
              className="form-input"
              value={formState.language}
              onChange={(e) => setFormState({ ...formState, language: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Cast</label>
            <input
              className="form-input"
              placeholder="Comma-separated lead actors"
              value={formState.cast}
              onChange={(e) => setFormState({ ...formState, cast: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Synopsis</label>
            <textarea
              rows={3}
              className="form-textarea"
              placeholder="Brief plot summary..."
              value={formState.synopsis}
              onChange={(e) => setFormState({ ...formState, synopsis: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* Movie Detail Modal */}
      <Modal
        isOpen={Boolean(detailMovie)}
        onClose={() => setDetailMovie(null)}
        title={detailMovie?.title || 'Movie Details'}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setDetailMovie(null)}>
            Close
          </button>
        }
      >
        {detailMovie && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                height: 120,
                borderRadius: 'var(--radius-md)',
                background: detailMovie.posterGradient,
                padding: 18,
                color: '#FFFFFF',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
              }}
            >
              <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>
                {detailMovie.genre} • {detailMovie.certificate} • {detailMovie.duration} min
              </div>
              <div className="font-display" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                {detailMovie.title}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: '0.85rem' }}>
              <div>
                <span style={{ color: 'var(--slate-500)' }}>Director:</span>{' '}
                <strong>{detailMovie.director}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--slate-500)' }}>Release:</span>{' '}
                <strong>{detailMovie.releaseDate}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--slate-500)' }}>Language:</span>{' '}
                <strong>{detailMovie.language}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--slate-500)' }}>Box Office:</span>{' '}
                <strong>${(detailMovie.boxOffice || 0).toLocaleString()}</strong>
              </div>
            </div>

            {detailMovie.cast && (
              <div style={{ fontSize: '0.85rem' }}>
                <div style={{ fontWeight: 700, color: 'var(--slate-800)', marginBottom: 4 }}>Cast</div>
                <div style={{ color: 'var(--slate-600)' }}>{detailMovie.cast}</div>
              </div>
            )}

            <div style={{ fontSize: '0.875rem' }}>
              <div style={{ fontWeight: 700, color: 'var(--slate-800)', marginBottom: 4 }}>
                Synopsis
              </div>
              <p style={{ color: 'var(--slate-600)', lineHeight: 1.6 }}>{detailMovie.synopsis}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Movie Removal"
        maxWidth={430}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                deleteMovie(deleteTarget.id);
                setDeleteTarget(null);
              }}
            >
              Delete Movie
            </button>
          </>
        }
      >
        <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)' }}>
          Are you sure you want to remove <strong>{deleteTarget?.title}</strong>? Any associated
          showtimes will also be cleared.
        </p>
      </Modal>
    </>
  );
}
