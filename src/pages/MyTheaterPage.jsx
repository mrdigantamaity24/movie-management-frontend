import { useState } from 'react';
import {
  Building2,
  Clock,
  Edit3,
  Mail,
  MapPin,
  Monitor,
  Phone,
  Plus,
  Trash2,
  UserCheck,
} from 'lucide-react';
import Modal from '../components/Modal';
import { useMovieData } from '../context/MovieDataContext';
import { usePermissions } from '../hooks/usePermissions';

const EMPTY_SCREEN = {
  name: '',
  format: 'Standard 4K',
  rows: 10,
  cols: 12,
  capacity: 120,
  status: 'Active',
};

export default function MyTheaterPage() {
  const {
    theater,
    screens,
    showtimes,
    updateTheater,
    addScreen,
    updateScreen,
    deleteScreen,
  } = useMovieData();
  const { hasPermission } = usePermissions();
  const canManage = hasPermission('theater.manage');

  const [theaterModalOpen, setTheaterModalOpen] = useState(false);
  const [theaterForm, setTheaterForm] = useState(theater);

  const [screenModalOpen, setScreenModalOpen] = useState(false);
  const [editingScreen, setEditingScreen] = useState(null);
  const [screenForm, setScreenForm] = useState(EMPTY_SCREEN);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const totalSeats = screens.reduce((sum, s) => sum + s.capacity, 0);
  const activeScreens = screens.filter((s) => s.status === 'Active').length;

  const openTheaterEdit = () => {
    setTheaterForm(theater);
    setTheaterModalOpen(true);
  };

  const handleSaveTheater = (e) => {
    e.preventDefault();
    if (!theaterForm.name.trim()) return;
    updateTheater(theaterForm);
    setTheaterModalOpen(false);
  };

  const openAddScreen = () => {
    setEditingScreen(null);
    setScreenForm(EMPTY_SCREEN);
    setScreenModalOpen(true);
  };

  const openEditScreen = (scr) => {
    setEditingScreen(scr);
    setScreenForm({
      name: scr.name,
      format: scr.format,
      rows: scr.rows || 10,
      cols: scr.cols || 12,
      capacity: scr.capacity,
      status: scr.status || 'Active',
    });
    setScreenModalOpen(true);
  };

  const handleSaveScreen = (e) => {
    e.preventDefault();
    if (!screenForm.name.trim()) return;
    if (editingScreen) {
      updateScreen(editingScreen.id, screenForm);
    } else {
      addScreen(screenForm);
    }
    setScreenModalOpen(false);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Theater</h1>
          <p className="page-description">
            Manage your owned theater property, operating details, and auditorium screens.
          </p>
        </div>
        {canManage && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={openTheaterEdit}>
              <Edit3 size={15} />
              Edit Theater Info
            </button>
            <button type="button" className="btn btn-primary" onClick={openAddScreen}>
              <Plus size={16} />
              Add Screen
            </button>
          </div>
        )}
      </div>

      {/* Theater Owner Hero Card */}
      <div className="card" style={{ padding: 24 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 14,
                background: 'linear-gradient(135deg, var(--crimson-600), var(--crimson-800))',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Building2 size={26} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h2 className="font-display" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                  {theater.name}
                </h2>
                <span
                  className={`badge ${
                    theater.status === 'Open' ? 'badge-success' : 'badge-warning'
                  }`}
                >
                  {theater.status}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  color: 'var(--slate-500)',
                  fontSize: '0.86rem',
                  marginTop: 6,
                }}
              >
                <UserCheck size={15} color="var(--crimson-600)" />
                <span>
                  Owner: <strong style={{ color: 'var(--slate-800)' }}>{theater.ownerName}</strong>
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              gap: 24,
              flexWrap: 'wrap',
              padding: '10px 18px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--slate-50)',
              border: '1px solid var(--border)',
            }}
          >
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--slate-500)', fontWeight: 600 }}>
                TOTAL SCREENS
              </div>
              <div className="font-display" style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                {screens.length}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--slate-500)', fontWeight: 600 }}>
                ACTIVE HALLS
              </div>
              <div className="font-display" style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                {activeScreens}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--slate-500)', fontWeight: 600 }}>
                TOTAL SEATS
              </div>
              <div className="font-display" style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                {totalSeats}
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 14,
            marginTop: 20,
            paddingTop: 18,
            borderTop: '1px solid var(--slate-100)',
            fontSize: '0.84rem',
            color: 'var(--slate-600)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPin size={15} color="var(--crimson-600)" />
            <span>
              {theater.location}, {theater.city}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Phone size={15} color="var(--crimson-600)" />
            <span>{theater.phone}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Mail size={15} color="var(--crimson-600)" />
            <span>{theater.email}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={15} color="var(--crimson-600)" />
            <span>Hours: {theater.openHours}</span>
          </div>
        </div>
      </div>

      {/* Auditoriums / Screens Grid */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Auditoriums &amp; Screens</h2>
            <p className="card-subtitle">
              Configure seating layouts, projection formats, and hall availability.
            </p>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Screen Name</th>
                <th>Projection / Audio</th>
                <th>Layout (Rows × Cols)</th>
                <th>Capacity</th>
                <th>Scheduled Shows</th>
                <th>Status</th>
                {canManage && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {screens.map((scr) => {
                const showCount = showtimes.filter((s) => s.screen === scr.name).length;
                return (
                  <tr key={scr.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontWeight: 700, color: 'var(--slate-900)' }}>
                        <Monitor size={16} color="var(--crimson-600)" />
                        {scr.name}
                      </div>
                    </td>
                    <td>{scr.format}</td>
                    <td>
                      {scr.rows || 10} × {scr.cols || 12}
                    </td>
                    <td style={{ fontWeight: 600 }}>{scr.capacity} seats</td>
                    <td>{showCount} shows</td>
                    <td>
                      <span
                        className={`badge ${
                          scr.status === 'Active' ? 'badge-success' : 'badge-warning'
                        }`}
                      >
                        {scr.status || 'Active'}
                      </span>
                    </td>
                    {canManage && (
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon"
                            onClick={() => openEditScreen(scr)}
                            aria-label={`Edit ${scr.name}`}
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon"
                            style={{ color: 'var(--crimson-600)' }}
                            onClick={() => setDeleteTarget(scr)}
                            aria-label={`Delete ${scr.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Theater Info Modal */}
      <Modal
        isOpen={theaterModalOpen}
        onClose={() => setTheaterModalOpen(false)}
        title="Edit Theater Information"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setTheaterModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="theater-form" className="btn btn-primary">
              Save Theater Details
            </button>
          </>
        }
      >
        <form
          id="theater-form"
          onSubmit={handleSaveTheater}
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}
        >
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Theater Name *</label>
            <input
              required
              className="form-input"
              value={theaterForm.name}
              onChange={(e) => setTheaterForm({ ...theaterForm, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Owner Name *</label>
            <input
              required
              className="form-input"
              value={theaterForm.ownerName}
              onChange={(e) => setTheaterForm({ ...theaterForm, ownerName: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Operating Status</label>
            <select
              className="form-select"
              value={theaterForm.status}
              onChange={(e) => setTheaterForm({ ...theaterForm, status: e.target.value })}
            >
              <option value="Open">Open</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Street Address</label>
            <input
              className="form-input"
              value={theaterForm.location}
              onChange={(e) => setTheaterForm({ ...theaterForm, location: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">City</label>
            <input
              className="form-input"
              value={theaterForm.city}
              onChange={(e) => setTheaterForm({ ...theaterForm, city: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone</label>
            <input
              className="form-input"
              value={theaterForm.phone}
              onChange={(e) => setTheaterForm({ ...theaterForm, phone: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Support Email</label>
            <input
              type="email"
              className="form-input"
              value={theaterForm.email}
              onChange={(e) => setTheaterForm({ ...theaterForm, email: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Opening Hours</label>
            <input
              className="form-input"
              value={theaterForm.openHours}
              onChange={(e) => setTheaterForm({ ...theaterForm, openHours: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* Add / Edit Screen Modal */}
      <Modal
        isOpen={screenModalOpen}
        onClose={() => setScreenModalOpen(false)}
        title={editingScreen ? `Edit ${editingScreen.name}` : 'Add Auditorium Screen'}
        maxWidth={460}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setScreenModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="screen-form" className="btn btn-primary">
              {editingScreen ? 'Save Screen' : 'Add Screen'}
            </button>
          </>
        }
      >
        <form id="screen-form" onSubmit={handleSaveScreen} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Screen Name *</label>
            <input
              required
              className="form-input"
              placeholder="e.g. Gold Class Hall 5"
              value={screenForm.name}
              onChange={(e) => setScreenForm({ ...screenForm, name: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Format</label>
              <select
                className="form-select"
                value={screenForm.format}
                onChange={(e) => setScreenForm({ ...screenForm, format: e.target.value })}
              >
                <option value="IMAX Laser">IMAX Laser</option>
                <option value="Dolby Atmos">Dolby Atmos</option>
                <option value="Standard 4K">Standard 4K</option>
                <option value="Recliner VIP">Recliner VIP</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={screenForm.status}
                onChange={(e) => setScreenForm({ ...screenForm, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Rows</label>
              <input
                type="number"
                min="2"
                max="30"
                className="form-input"
                value={screenForm.rows}
                onChange={(e) => {
                  const rows = Number(e.target.value) || 0;
                  setScreenForm({
                    ...screenForm,
                    rows,
                    capacity: rows * (Number(screenForm.cols) || 0),
                  });
                }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Cols</label>
              <input
                type="number"
                min="2"
                max="30"
                className="form-input"
                value={screenForm.cols}
                onChange={(e) => {
                  const cols = Number(e.target.value) || 0;
                  setScreenForm({
                    ...screenForm,
                    cols,
                    capacity: (Number(screenForm.rows) || 0) * cols,
                  });
                }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Seats</label>
              <input
                type="number"
                min="10"
                max="600"
                className="form-input"
                value={screenForm.capacity}
                onChange={(e) => setScreenForm({ ...screenForm, capacity: e.target.value })}
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Screen Confirmation */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove Screen"
        maxWidth={420}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                deleteScreen(deleteTarget.id);
                setDeleteTarget(null);
              }}
            >
              Remove Screen
            </button>
          </>
        }
      >
        <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)' }}>
          Are you sure you want to remove <strong>{deleteTarget?.name}</strong> from your theater?
        </p>
      </Modal>
    </>
  );
}
