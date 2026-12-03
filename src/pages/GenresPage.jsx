import { useState } from 'react';
import { Plus, Power, Tags, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import { useMovieData } from '../context/MovieDataContext';
import { usePermissions } from '../hooks/usePermissions';

export default function GenresPage() {
  const { genres, movies, addGenre, toggleGenre, deleteGenre } = useMovieData();
  const { hasPermission } = usePermissions();
  const canManage = hasPermission('genres.manage');
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#DC2626');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addGenre({ name, description, color });
    setName('');
    setDescription('');
    setModalOpen(false);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Genres &amp; Categories</h1>
          <p className="page-description">
            Organize your movie catalog with active genre tags and classifications.
          </p>
        </div>
        {canManage && (
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            Add Genre
          </button>
        )}
      </div>

      <div className="genres-grid">
        {genres.map((genre) => {
          const movieCount = movies.filter((m) => m.genre === genre.name).length;
          return (
            <div
              key={genre.id}
              className="card"
              style={{
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 14,
                opacity: genre.active ? 1 : 0.7,
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: genre.color,
                      }}
                    />
                    <h3 className="card-title">{genre.name}</h3>
                  </div>
                  <span className={`badge ${genre.active ? 'badge-success' : 'badge-neutral'}`}>
                    {genre.active ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--slate-500)', marginTop: 10 }}>
                  {genre.description || 'No description provided.'}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 12,
                  borderTop: '1px solid var(--slate-100)',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--slate-600)',
                  }}
                >
                  <Tags size={13} />
                  {movieCount} {movieCount === 1 ? 'movie' : 'movies'}
                </span>

                {canManage && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm btn-icon"
                      onClick={() => toggleGenre(genre.id)}
                      title={genre.active ? 'Disable genre' : 'Enable genre'}
                    >
                      <Power size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-soft-danger btn-sm btn-icon"
                      onClick={() => deleteGenre(genre.id)}
                      title="Delete genre"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create New Genre"
        maxWidth={440}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="genre-form" className="btn btn-primary">
              Create Genre
            </button>
          </>
        }
      >
        <form id="genre-form" onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Genre Name *</label>
            <input
              required
              className="form-input"
              placeholder="e.g. Documentary"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              rows={3}
              className="form-textarea"
              placeholder="Short description for catalog filtering..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Tag Accent Color</label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              style={{ width: 56, height: 36, padding: 2, border: '1px solid var(--border)', borderRadius: 6 }}
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
