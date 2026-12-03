import { createContext, useContext, useState } from 'react';

const AUTH_STORAGE_KEY = 'cineops_admin_session';

const AuthContext = createContext(null);

function readStoredSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY) || sessionStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredSession());

  const login = async ({ email, password, remember }) => {
    await new Promise((resolve) => setTimeout(resolve, 450));

    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== 'admin@cineops.io' || password !== 'admin123') {
      throw new Error('Invalid administrator credentials. Use admin@cineops.io / admin123.');
    }

    const sessionUser = {
      id: 'adm-01',
      name: 'Alex Rivera',
      email: 'admin@cineops.io',
      roleId: 'role-super-admin',
      role: 'Super Admin',
      theater: 'CineOps Flagship Multiplex',
    };

    const serialized = JSON.stringify(sessionUser);
    if (remember) {
      localStorage.setItem(AUTH_STORAGE_KEY, serialized);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } else {
      sessionStorage.setItem(AUTH_STORAGE_KEY, serialized);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }

    setUser(sessionUser);
    return sessionUser;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
  };

  const updateProfile = (updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...updates };
      const serialized = JSON.stringify(next);
      if (localStorage.getItem(AUTH_STORAGE_KEY)) {
        localStorage.setItem(AUTH_STORAGE_KEY, serialized);
      } else {
        sessionStorage.setItem(AUTH_STORAGE_KEY, serialized);
      }
      return next;
    });
  };

  const switchRole = (roleId, roleName) => {
    updateProfile({ roleId, role: roleName });
  };

  return (
    <AuthContext.Provider
      value={{
        user: user ? { ...user, roleId: user.roleId || 'role-super-admin' } : null,
        isAuthenticated: Boolean(user),
        login,
        logout,
        updateProfile,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
