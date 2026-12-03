import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMovieData } from '../context/MovieDataContext';

export function usePermissions() {
  const { user } = useAuth();
  const { roles } = useMovieData();

  const activeRole = useMemo(() => {
    return roles.find((r) => r.id === user?.roleId) || roles[0] || null;
  }, [roles, user?.roleId]);

  const permissionSet = useMemo(() => {
    return new Set(activeRole?.permissions || []);
  }, [activeRole]);

  const hasPermission = (key) => {
    if (!key) return true;
    return permissionSet.has(key);
  };

  return {
    activeRole,
    permissions: activeRole?.permissions || [],
    hasPermission,
  };
}
