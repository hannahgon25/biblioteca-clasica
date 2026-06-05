/**
 * App.tsx — configuración de rutas con React Router v6.
 * Layout: Navbar + <Outlet> + Toaster
 */
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import HomePage       from './pages/HomePage';
import LoginPage      from './pages/LoginPage';
import RegisterPage   from './pages/RegisterPage';
import CatalogPage    from './pages/CatalogPage';
import BookDetailPage from './pages/BookDetailPage';
import MyLoansPage    from './pages/MyLoansPage';
import FavoritesPage  from './pages/FavoritesPage';
import AdminDashboard from './pages/admin/AdminDashboard';

function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-brown/8 py-6 text-center text-sm text-brown/40">
        © {new Date().getFullYear()} Biblioteca Clásica ·{' '}
        <span className="italic">"Un enfoque en las letras que nos llevan a otros mundos"</span>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#FDFBF7',
              color: '#3E2723',
              border: '1px solid rgba(62,39,35,0.12)',
              borderRadius: '12px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#FFB300', secondary: '#FDFBF7' } },
          }}
        />

        <Routes>
          <Route element={<Layout />}>
            {/* Públicas */}
            <Route path="/"          element={<HomePage />} />
            <Route path="/login"     element={<LoginPage />} />
            <Route path="/registro"  element={<RegisterPage />} />
            <Route path="/catalogo"  element={<CatalogPage />} />
            <Route path="/libro/:id" element={<BookDetailPage />} />

            {/* Usuario autenticado */}
            <Route path="/mis-prestamos" element={
              <ProtectedRoute><MyLoansPage /></ProtectedRoute>
            } />
            <Route path="/favoritos" element={
              <ProtectedRoute><FavoritesPage /></ProtectedRoute>
            } />

            {/* Solo admin */}
            <Route path="/admin" element={
              <ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>
            } />

            {/* 404 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
