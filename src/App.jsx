import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import { PermissionGate, ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute';
import ToastContainer from './components/ToastContainer';
import { AuthProvider } from './context/AuthContext';
import { MovieDataProvider } from './context/MovieDataContext';
import { ThemeProvider } from './context/ThemeContext';
import BookingsPage from './pages/BookingsPage';
import DashboardPage from './pages/DashboardPage';
import GenresPage from './pages/GenresPage';
import LoginPage from './pages/LoginPage';
import MoviesPage from './pages/MoviesPage';
import MyTheaterPage from './pages/MyTheaterPage';
import RolesPage from './pages/RolesPage';
import SettingsPage from './pages/SettingsPage';
import ShowtimesPage from './pages/ShowtimesPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MovieDataProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<PublicOnlyRoute />}>
                <Route path="/login" element={<LoginPage />} />
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route element={<AdminLayout />}>
                  <Route path="/" element={<DashboardPage />} />
                  <Route
                    path="/movies"
                    element={
                      <PermissionGate permission="movies.view">
                        <MoviesPage />
                      </PermissionGate>
                    }
                  />
                  <Route
                    path="/showtimes"
                    element={
                      <PermissionGate permission="showtimes.view">
                        <ShowtimesPage />
                      </PermissionGate>
                    }
                  />
                  <Route
                    path="/genres"
                    element={
                      <PermissionGate permission="genres.view">
                        <GenresPage />
                      </PermissionGate>
                    }
                  />
                  <Route
                    path="/bookings"
                    element={
                      <PermissionGate permission="bookings.view">
                        <BookingsPage />
                      </PermissionGate>
                    }
                  />
                  <Route
                    path="/theater"
                    element={
                      <PermissionGate permission="theater.view">
                        <MyTheaterPage />
                      </PermissionGate>
                    }
                  />
                  <Route
                    path="/roles"
                    element={
                      <PermissionGate permission="roles.view">
                        <RolesPage />
                      </PermissionGate>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <PermissionGate permission="settings.manage">
                        <SettingsPage />
                      </PermissionGate>
                    }
                  />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          <ToastContainer />
        </MovieDataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
