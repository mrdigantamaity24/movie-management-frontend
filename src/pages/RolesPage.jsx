import { useMemo, useState } from 'react';
import {
  CheckSquare,
  Edit3,
  KeyRound,
  Lock,
  Plus,
  Search,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import Modal from '../components/Modal';
import { useMovieData } from '../context/MovieDataContext';
import { usePermissions } from '../hooks/usePermissions';

const EMPTY_ROLE = {
  name: '',
  description: '',
  color: '#DC2626',
  permissions: ['movies.view', 'showtimes.view'],
};

const EMPTY_PERMISSION = {
  key: '',
  label: '',
  module: 'Movies Catalog',
  description: '',
};

export default function RolesPage() {
  const {
    roles,
    permissions,
    addRole,
    updateRole,
    deleteRole,
    addPermission,
    updatePermission,
    deletePermission,
  } = useMovieData();
  const { hasPermission } = usePermissions();

  const canManageRoles = hasPermission('roles.manage');
  const [activeTab, setActiveTab] = useState('roles');

  // Role modal state
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [roleForm, setRoleForm] = useState(EMPTY_ROLE);
  const [deleteRoleTarget, setDeleteRoleTarget] = useState(null);

  // Permission modal & filter state
  const [permSearch, setPermSearch] = useState('');
  const [permModuleFilter, setPermModuleFilter] = useState('All');
  const [permModalOpen, setPermModalOpen] = useState(false);
  const [editingPerm, setEditingPerm] = useState(null);
  const [permForm, setPermForm] = useState(EMPTY_PERMISSION);
  const [deletePermTarget, setDeletePermTarget] = useState(null);

  // Group dynamic permissions by module for the Role matrix
  const permissionGroups = useMemo(() => {
    const map = new Map();
    permissions.forEach((p) => {
      const mod = p.module || 'General';
      if (!map.has(mod)) map.set(mod, []);
      map.get(mod).push(p);
    });
    return Array.from(map.entries()).map(([module, perms]) => ({
      module,
      permissions: perms,
    }));
  }, [permissions]);

  const moduleNames = useMemo(
    () => Array.from(new Set(permissions.map((p) => p.module || 'General'))),
    [permissions]
  );

  const filteredPermissions = useMemo(() => {
    const q = permSearch.trim().toLowerCase();
    return permissions.filter((p) => {
      const matchesSearch =
        !q ||
        p.key.toLowerCase().includes(q) ||
        p.label.toLowerCase().includes(q) ||
        p.module.toLowerCase().includes(q);
      const matchesMod = permModuleFilter === 'All' || p.module === permModuleFilter;
      return matchesSearch && matchesMod;
    });
  }, [permissions, permSearch, permModuleFilter]);

  // Role handlers
  const openCreateRole = () => {
    setEditingRole(null);
    setRoleForm(EMPTY_ROLE);
    setRoleModalOpen(true);
  };

  const openEditRole = (role) => {
    setEditingRole(role);
    setRoleForm({
      name: role.name,
      description: role.description,
      color: role.color,
      permissions: [...role.permissions],
    });
    setRoleModalOpen(true);
  };

  const toggleRolePermission = (key) => {
    setRoleForm((prev) => {
      const exists = prev.permissions.includes(key);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((p) => p !== key)
          : [...prev.permissions, key],
      };
    });
  };

  const toggleModuleAll = (group) => {
    const keys = group.permissions.map((p) => p.key);
    const allSelected = keys.every((k) => roleForm.permissions.includes(k));
    setRoleForm((prev) => ({
      ...prev,
      permissions: allSelected
        ? prev.permissions.filter((p) => !keys.includes(p))
        : Array.from(new Set([...prev.permissions, ...keys])),
    }));
  };

  const handleSaveRole = (e) => {
    e.preventDefault();
    if (!roleForm.name.trim()) return;
    if (editingRole) {
      updateRole(editingRole.id, roleForm);
    } else {
      addRole(roleForm);
    }
    setRoleModalOpen(false);
  };

  // Permission handlers
  const openCreatePerm = () => {
    setEditingPerm(null);
    setPermForm(EMPTY_PERMISSION);
    setPermModalOpen(true);
  };

  const openEditPerm = (perm) => {
    setEditingPerm(perm);
    setPermForm({
      key: perm.key,
      label: perm.label,
      module: perm.module,
      description: perm.description || '',
    });
    setPermModalOpen(true);
  };

  const handleSavePerm = (e) => {
    e.preventDefault();
    if (!permForm.key.trim() || !permForm.label.trim()) return;
    if (editingPerm) {
      updatePermission(editingPerm.id, permForm);
    } else {
      addPermission(permForm);
    }
    setPermModalOpen(false);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Roles &amp; Permissions</h1>
          <p className="page-description">
            Manage admin roles, assign access matrices, and add or remove system permissions.
          </p>
        </div>

        {canManageRoles && (
          <div style={{ display: 'flex', gap: 10 }}>
            {activeTab === 'roles' ? (
              <button type="button" className="btn btn-primary" onClick={openCreateRole}>
                <Plus size={16} />
                Create Role
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={openCreatePerm}>
                <Plus size={16} />
                Add Permission
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tabs: Roles vs Permissions */}
      <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
        <button
          type="button"
          onClick={() => setActiveTab('roles')}
          className={`btn btn-sm ${activeTab === 'roles' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <Shield size={15} />
          Roles ({roles.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('permissions')}
          className={`btn btn-sm ${activeTab === 'permissions' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <KeyRound size={15} />
          Permissions ({permissions.length})
        </button>
      </div>

      {activeTab === 'roles' ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 18,
          }}
        >
          {roles.map((role) => (
            <div
              key={role.id}
              className="card"
              style={{
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: role.color,
                        flexShrink: 0,
                      }}
                    />
                    <h3 className="card-title">{role.name}</h3>
                  </div>

                  {role.isSystem ? (
                    <span className="badge badge-danger">
                      <Lock size={11} />
                      System
                    </span>
                  ) : (
                    <span className="badge badge-neutral">Custom</span>
                  )}
                </div>

                <p style={{ fontSize: '0.84rem', color: 'var(--slate-500)', marginTop: 10 }}>
                  {role.description || 'Custom access role.'}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
                  {permissionGroups.map((group) => {
                    const granted = group.permissions.filter((p) =>
                      role.permissions.includes(p.key)
                    ).length;
                    if (granted === 0) return null;
                    return (
                      <span
                        key={group.module}
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          padding: '3px 8px',
                          borderRadius: 6,
                          backgroundColor: 'var(--slate-100)',
                          color: 'var(--slate-700)',
                        }}
                      >
                        {group.module}: {granted}/{group.permissions.length}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 14,
                  borderTop: '1px solid var(--slate-100)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    fontSize: '0.78rem',
                    color: 'var(--slate-500)',
                    fontWeight: 600,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Users size={13} />
                    {role.membersCount} admins
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <CheckSquare size={13} />
                    {role.permissions.length} perms
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  {canManageRoles && !role.isSystem && (
                    <>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEditRole(role)}
                      >
                        <Edit3 size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-soft-danger btn-sm btn-icon"
                        onClick={() => setDeleteRoleTarget(role)}
                        aria-label={`Delete ${role.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                  {role.isSystem && (
                    <span style={{ fontSize: '0.76rem', color: 'var(--slate-400)', fontWeight: 500 }}>
                      All permissions
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Permissions Toolbar */}
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', width: 280 }}>
                <Search
                  size={15}
                  color="#94A3B8"
                  style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="search"
                  className="form-input"
                  placeholder="Search permission key or label..."
                  value={permSearch}
                  onChange={(e) => setPermSearch(e.target.value)}
                  style={{ paddingLeft: 32, paddingTop: 7, paddingBottom: 7 }}
                />
              </div>

              <select
                className="form-select"
                value={permModuleFilter}
                onChange={(e) => setPermModuleFilter(e.target.value)}
                style={{ width: 200, paddingTop: 7, paddingBottom: 7 }}
                aria-label="Filter permissions by module"
              >
                <option value="All">All Modules</option>
                {moduleNames.map((mod) => (
                  <option key={mod} value={mod}>
                    {mod}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Permissions Table */}
          <div className="card">
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Permission Key</th>
                    <th>Label</th>
                    <th>Module</th>
                    <th>Description</th>
                    <th>Assigned Roles</th>
                    {canManageRoles && <th style={{ textAlign: 'right' }}>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredPermissions.map((perm) => {
                    const roleCount = roles.filter((r) => r.permissions.includes(perm.key)).length;
                    return (
                      <tr key={perm.id}>
                        <td>
                          <code
                            style={{
                              padding: '3px 8px',
                              borderRadius: 6,
                              backgroundColor: 'var(--crimson-50)',
                              color: 'var(--crimson-600)',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                            }}
                          >
                            {perm.key}
                          </code>
                        </td>
                        <td style={{ fontWeight: 600, color: 'var(--slate-900)' }}>{perm.label}</td>
                        <td>
                          <span className="badge badge-neutral">{perm.module}</span>
                        </td>
                        <td style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>
                          {perm.description || '—'}
                        </td>
                        <td style={{ fontWeight: 600 }}>{roleCount} roles</td>
                        {canManageRoles && (
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button
                                type="button"
                                className="btn btn-ghost btn-icon"
                                onClick={() => openEditPerm(perm)}
                                aria-label={`Edit ${perm.key}`}
                              >
                                <Edit3 size={15} />
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-icon"
                                style={{ color: 'var(--crimson-600)' }}
                                onClick={() => setDeletePermTarget(perm)}
                                aria-label={`Delete ${perm.key}`}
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
        </>
      )}

      {/* Create / Edit Role Modal */}
      <Modal
        isOpen={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title={editingRole ? `Edit Role: ${editingRole.name}` : 'Create New Role'}
        maxWidth={640}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setRoleModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="role-form" className="btn btn-primary">
              {editingRole ? 'Save Role' : 'Create Role'}
            </button>
          </>
        }
      >
        <form id="role-form" onSubmit={handleSaveRole} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Role Name *</label>
              <input
                required
                className="form-input"
                placeholder="e.g. Regional Supervisor"
                value={roleForm.name}
                onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Badge Color</label>
              <input
                type="color"
                value={roleForm.color}
                onChange={(e) => setRoleForm({ ...roleForm, color: e.target.value })}
                style={{
                  width: 56,
                  height: 40,
                  padding: 3,
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--surface)',
                }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <input
              className="form-input"
              placeholder="Summarize what this role is responsible for..."
              value={roleForm.description}
              onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
            />
          </div>

          <div>
            <div style={{ marginBottom: 10 }}>
              <span className="form-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Shield size={14} color="var(--crimson-600)" />
                Permission Matrix ({roleForm.permissions.length} selected)
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {permissionGroups.map((group) => {
                const allChecked = group.permissions.every((p) =>
                  roleForm.permissions.includes(p.key)
                );
                return (
                  <div
                    key={group.module}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      padding: 12,
                      backgroundColor: 'var(--slate-50)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 10,
                      }}
                    >
                      <strong style={{ fontSize: '0.84rem', color: 'var(--slate-900)' }}>
                        {group.module}
                      </strong>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '2px 8px', fontSize: '0.75rem', color: 'var(--crimson-600)' }}
                        onClick={() => toggleModuleAll(group)}
                      >
                        {allChecked ? 'Clear all' : 'Select all'}
                      </button>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
                        gap: 8,
                      }}
                    >
                      {group.permissions.map((perm) => {
                        const checked = roleForm.permissions.includes(perm.key);
                        return (
                          <label
                            key={perm.key}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              fontSize: '0.82rem',
                              color: 'var(--slate-700)',
                              cursor: 'pointer',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleRolePermission(perm.key)}
                              style={{ accentColor: 'var(--crimson-600)', width: 15, height: 15 }}
                            />
                            {perm.label}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>

      {/* Add / Edit Permission Modal */}
      <Modal
        isOpen={permModalOpen}
        onClose={() => setPermModalOpen(false)}
        title={editingPerm ? `Edit Permission: ${editingPerm.key}` : 'Add New Permission'}
        maxWidth={480}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setPermModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="perm-form" className="btn btn-primary">
              {editingPerm ? 'Save Permission' : 'Add Permission'}
            </button>
          </>
        }
      >
        <form id="perm-form" onSubmit={handleSavePerm} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Permission Key *</label>
            <input
              required
              className="form-input"
              placeholder="e.g. reports.export"
              value={permForm.key}
              onChange={(e) => setPermForm({ ...permForm, key: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Display Label *</label>
            <input
              required
              className="form-input"
              placeholder="e.g. Export Box Office Reports"
              value={permForm.label}
              onChange={(e) => setPermForm({ ...permForm, label: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Module *</label>
            <input
              required
              className="form-input"
              list="permission-modules"
              placeholder="e.g. Reports & Analytics"
              value={permForm.module}
              onChange={(e) => setPermForm({ ...permForm, module: e.target.value })}
            />
            <datalist id="permission-modules">
              {moduleNames.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              rows={2}
              className="form-textarea"
              placeholder="What does this permission allow?"
              value={permForm.description}
              onChange={(e) => setPermForm({ ...permForm, description: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* Delete Role Confirmation */}
      <Modal
        isOpen={Boolean(deleteRoleTarget)}
        onClose={() => setDeleteRoleTarget(null)}
        title="Delete Custom Role"
        maxWidth={420}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDeleteRoleTarget(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                deleteRole(deleteRoleTarget.id);
                setDeleteRoleTarget(null);
              }}
            >
              Delete Role
            </button>
          </>
        }
      >
        <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)' }}>
          Are you sure you want to delete the <strong>{deleteRoleTarget?.name}</strong> role?
        </p>
      </Modal>

      {/* Delete Permission Confirmation */}
      <Modal
        isOpen={Boolean(deletePermTarget)}
        onClose={() => setDeletePermTarget(null)}
        title="Delete Permission"
        maxWidth={420}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDeletePermTarget(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                deletePermission(deletePermTarget.id);
                setDeletePermTarget(null);
              }}
            >
              Delete Permission
            </button>
          </>
        }
      >
        <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)' }}>
          Are you sure you want to delete <code>{deletePermTarget?.key}</code>? It will be
          removed from all roles that currently include it.
        </p>
      </Modal>
    </>
  );
}
