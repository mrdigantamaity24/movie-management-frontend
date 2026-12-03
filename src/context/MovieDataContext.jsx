import { createContext, useCallback, useContext, useState } from 'react';
import {
  INITIAL_BOOKINGS,
  INITIAL_GENRES,
  INITIAL_MOVIES,
  INITIAL_PERMISSIONS,
  INITIAL_ROLES,
  INITIAL_SCREENS,
  INITIAL_SHOWTIMES,
  INITIAL_THEATER,
} from '../data/mockData';

const MovieDataContext = createContext(null);

const POSTER_GRADIENTS = [
  'linear-gradient(135deg, #7F1D1D 0%, #DC2626 55%, #1E293B 100%)',
  'linear-gradient(135deg, #0F172A 0%, #334155 60%, #991B1B 100%)',
  'linear-gradient(135deg, #064E3B 0%, #059669 65%, #0F172A 100%)',
  'linear-gradient(135deg, #1E1B4B 0%, #4338CA 50%, #DC2626 100%)',
];

export function MovieDataProvider({ children }) {
  const [movies, setMovies] = useState(INITIAL_MOVIES);
  const [genres, setGenres] = useState(INITIAL_GENRES);
  const [showtimes, setShowtimes] = useState(INITIAL_SHOWTIMES);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [permissions, setPermissions] = useState(INITIAL_PERMISSIONS);
  const [theater, setTheater] = useState(INITIAL_THEATER);
  const [screens, setScreens] = useState(INITIAL_SCREENS);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addMovie = (movieInput) => {
    const newMovie = {
      ...movieInput,
      id: `mov-${Date.now()}`,
      boxOffice: Number(movieInput.boxOffice) || 0,
      duration: Number(movieInput.duration) || 120,
      rating: Number(movieInput.rating) || 8.0,
      posterGradient: POSTER_GRADIENTS[movies.length % POSTER_GRADIENTS.length],
    };
    setMovies((prev) => [newMovie, ...prev]);
    notify(`"${newMovie.title}" added to catalog.`);
    return newMovie;
  };

  const updateMovie = (id, updates) => {
    setMovies((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              ...updates,
              duration: Number(updates.duration ?? m.duration),
              rating: Number(updates.rating ?? m.rating),
              boxOffice: Number(updates.boxOffice ?? m.boxOffice),
            }
          : m
      )
    );
    notify('Movie details updated.');
  };

  const deleteMovie = (id) => {
    const target = movies.find((m) => m.id === id);
    setMovies((prev) => prev.filter((m) => m.id !== id));
    setShowtimes((prev) => prev.filter((s) => s.movieId !== id));
    notify(`"${target?.title || 'Movie'}" removed from catalog.`, 'info');
  };

  const addGenre = (genreInput) => {
    const newGenre = {
      id: `g-${Date.now()}`,
      name: genreInput.name.trim(),
      description: genreInput.description.trim(),
      active: true,
      color: genreInput.color || '#DC2626',
    };
    setGenres((prev) => [...prev, newGenre]);
    notify(`Genre "${newGenre.name}" created.`);
  };

  const toggleGenre = (id) => {
    setGenres((prev) =>
      prev.map((g) => (g.id === id ? { ...g, active: !g.active } : g))
    );
    notify('Genre status updated.');
  };

  const deleteGenre = (id) => {
    setGenres((prev) => prev.filter((g) => g.id !== id));
    notify('Genre removed.', 'info');
  };

  const addShowtime = (input) => {
    const movie = movies.find((m) => m.id === input.movieId);
    const screen = screens.find((s) => s.name === input.screen);
    const newShowtime = {
      id: `sh-${Date.now()}`,
      movieId: input.movieId,
      movieTitle: movie?.title || 'Untitled',
      screen: input.screen,
      date: input.date,
      time: input.time,
      price: Number(input.price) || 15,
      totalSeats: screen?.capacity || 120,
      bookedSeats: 0,
    };
    setShowtimes((prev) => [newShowtime, ...prev]);
    notify(`Showtime scheduled for "${newShowtime.movieTitle}".`);
  };

  const deleteShowtime = (id) => {
    setShowtimes((prev) => prev.filter((s) => s.id !== id));
    notify('Showtime removed.', 'info');
  };

  const updateBookingStatus = (id, status) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b))
    );
    notify(`Booking ${id} marked as ${status}.`);
  };

  const addRole = (roleInput) => {
    const newRole = {
      id: `role-${Date.now()}`,
      name: roleInput.name.trim(),
      description: roleInput.description.trim(),
      color: roleInput.color || '#DC2626',
      isSystem: false,
      membersCount: 0,
      permissions: roleInput.permissions || [],
    };
    setRoles((prev) => [...prev, newRole]);
    notify(`Role "${newRole.name}" created.`);
    return newRole;
  };

  const updateRole = (id, updates) => {
    setRoles((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
    );
    notify('Role permissions updated.');
  };

  const deleteRole = (id) => {
    const target = roles.find((r) => r.id === id);
    if (target?.isSystem) return;
    setRoles((prev) => prev.filter((r) => r.id !== id));
    notify(`Role "${target?.name || 'Role'}" removed.`, 'info');
  };

  const addPermission = (permInput) => {
    const cleanKey = permInput.key.trim().toLowerCase().replace(/\s+/g, '.');
    const newPerm = {
      id: `p-${Date.now()}`,
      key: cleanKey,
      label: permInput.label.trim(),
      module: permInput.module.trim() || 'Custom',
      description: permInput.description.trim(),
    };
    setPermissions((prev) => [...prev, newPerm]);
    // Automatically grant new permissions to Super Admin
    setRoles((prev) =>
      prev.map((r) =>
        r.id === 'role-super-admin' && !r.permissions.includes(cleanKey)
          ? { ...r, permissions: [...r.permissions, cleanKey] }
          : r
      )
    );
    notify(`Permission "${newPerm.key}" added.`);
    return newPerm;
  };

  const updatePermission = (id, updates) => {
    const existing = permissions.find((p) => p.id === id);
    const nextKey = (updates.key ?? existing?.key ?? '').trim().toLowerCase().replace(/\s+/g, '.');
    setPermissions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates, key: nextKey } : p))
    );
    if (existing && nextKey && existing.key !== nextKey) {
      setRoles((prev) =>
        prev.map((r) => ({
          ...r,
          permissions: r.permissions.map((k) => (k === existing.key ? nextKey : k)),
        }))
      );
    }
    notify('Permission updated.');
  };

  const deletePermission = (id) => {
    const target = permissions.find((p) => p.id === id);
    setPermissions((prev) => prev.filter((p) => p.id !== id));
    if (target) {
      setRoles((prev) =>
        prev.map((r) => ({
          ...r,
          permissions: r.permissions.filter((k) => k !== target.key),
        }))
      );
    }
    notify(`Permission "${target?.key || ''}" deleted.`, 'info');
  };

  const updateTheater = (updates) => {
    setTheater((prev) => ({ ...prev, ...updates }));
    notify('Theater details updated.');
  };

  const addScreen = (screenInput) => {
    const rows = Number(screenInput.rows) || 10;
    const cols = Number(screenInput.cols) || 12;
    const newScreen = {
      id: `scr-${Date.now()}`,
      name: screenInput.name.trim(),
      format: screenInput.format || 'Standard 4K',
      rows,
      cols,
      capacity: Number(screenInput.capacity) || rows * cols,
      status: screenInput.status || 'Active',
    };
    setScreens((prev) => [...prev, newScreen]);
    notify(`Screen "${newScreen.name}" added to your theater.`);
  };

  const updateScreen = (id, updates) => {
    setScreens((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              ...updates,
              rows: Number(updates.rows ?? s.rows),
              cols: Number(updates.cols ?? s.cols),
              capacity: Number(updates.capacity ?? s.capacity),
            }
          : s
      )
    );
    notify('Screen updated.');
  };

  const deleteScreen = (id) => {
    const target = screens.find((s) => s.id === id);
    setScreens((prev) => prev.filter((s) => s.id !== id));
    notify(`Screen "${target?.name || ''}" removed.`, 'info');
  };

  return (
    <MovieDataContext.Provider
      value={{
        movies,
        genres,
        showtimes,
        bookings,
        roles,
        permissions,
        theater,
        screens,
        toasts,
        notify,
        dismissToast,
        addMovie,
        updateMovie,
        deleteMovie,
        addGenre,
        toggleGenre,
        deleteGenre,
        addShowtime,
        deleteShowtime,
        updateBookingStatus,
        addRole,
        updateRole,
        deleteRole,
        addPermission,
        updatePermission,
        deletePermission,
        updateTheater,
        addScreen,
        updateScreen,
        deleteScreen,
      }}
    >
      {children}
    </MovieDataContext.Provider>
  );
}

export function useMovieData() {
  const ctx = useContext(MovieDataContext);
  if (!ctx) {
    throw new Error('useMovieData must be used inside MovieDataProvider');
  }
  return ctx;
}
