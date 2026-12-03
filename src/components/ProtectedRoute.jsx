import { ShieldAlert } from 'lucide-react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePermissions } from '../hooks/usePermissions';

export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export function PermissionGate({ permission, children }) {
  const { hasPermission, activeRole } = usePermissions();

  if (!hasPermission(permission)) {
    return (
      <div className="card" style={{ padding: 48, textAlign: 'center', maxWidth: 520, margin: '40px auto' }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 14,
            backgroundColor: 'var(--crimson-50)',
            color: 'var(--crimson-600)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 14,
          }}
        >
          <ShieldAlert size={26} />
        </div>
        <h2 className="card-title" style={{ fontSize: '1.2rem' }}>
          Access Restricted
        </h2>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.875rem', marginTop: 8 }}>
          Your current role (<strong>{activeRole?.name}</strong>) does not include the{' '}
          <code>{permission}</code> permission required to view this section.
        </p>
        <div style={{ marginTop: 20 }}>
          <Link to="/" className="btn btn-primary btn-sm">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
