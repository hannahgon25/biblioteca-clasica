/**
 * Navbar — barra de navegación principal.
 * Adaptativa: muestra opciones según rol (user / admin).
 */
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, Heart, BookMarked, LayoutDashboard, LogOut, User, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) =>
    location.pathname === path
      ? 'text-mustard-600 font-semibold'
      : 'text-brown/70 hover:text-brown';

  return (
    <nav className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-brown/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 bg-brown rounded-lg flex items-center justify-center group-hover:bg-mustard transition-colors">
            <BookOpen size={16} className="text-cream" />
          </div>
          <div className="leading-tight hidden sm:block">
            <div className="font-serif text-base font-bold text-brown">Biblioteca Clásica</div>
            <div className="text-[10px] text-brown/50 tracking-wide -mt-0.5">Préstamos de Literatura</div>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/catalogo" className={`text-sm transition-colors ${isActive('/catalogo')}`}>
            Catálogo
          </Link>

          {isAuthenticated && !isAdmin && (
            <>
              <Link to="/mis-prestamos" className={`text-sm transition-colors ${isActive('/mis-prestamos')}`}>
                Mis Préstamos
              </Link>
              <Link to="/favoritos" className={`text-sm transition-colors ${isActive('/favoritos')}`}>
                Favoritos
              </Link>
            </>
          )}

          {isAdmin && (
            <Link to="/admin" className={`text-sm transition-colors ${isActive('/admin')}`}>
              Dashboard
            </Link>
          )}
        </div>

        {/* Auth actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2 text-sm text-brown/70">
                <div className="w-7 h-7 bg-mustard/20 rounded-full flex items-center justify-center">
                  <User size={13} className="text-brown" />
                </div>
                <span className="font-medium text-brown">{user?.first_name}</span>
                {isAdmin && (
                  <span className="text-[10px] bg-mustard/20 text-mustard-600 px-1.5 py-0.5 rounded-full font-medium">
                    Admin
                  </span>
                )}
              </div>
              <button onClick={handleLogout} className="btn-ghost text-sm py-1.5 px-3">
                <LogOut size={14} />
                Salir
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost text-sm py-1.5">Iniciar sesión</Link>
              <Link to="/registro" className="btn-primary text-sm py-2">Registrarse</Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-brown/8"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={20} className="text-brown" /> : <Menu size={20} className="text-brown" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-brown/10 bg-cream px-4 py-4 space-y-3 animate-fade-in">
          <Link to="/catalogo" className="flex items-center gap-2 text-sm text-brown py-2" onClick={() => setMenuOpen(false)}>
            <BookOpen size={16} /> Catálogo
          </Link>
          {isAuthenticated && !isAdmin && (
            <>
              <Link to="/mis-prestamos" className="flex items-center gap-2 text-sm text-brown py-2" onClick={() => setMenuOpen(false)}>
                <BookMarked size={16} /> Mis Préstamos
              </Link>
              <Link to="/favoritos" className="flex items-center gap-2 text-sm text-brown py-2" onClick={() => setMenuOpen(false)}>
                <Heart size={16} /> Favoritos
              </Link>
            </>
          )}
          {isAdmin && (
            <Link to="/admin" className="flex items-center gap-2 text-sm text-brown py-2" onClick={() => setMenuOpen(false)}>
              <LayoutDashboard size={16} /> Dashboard Admin
            </Link>
          )}
          <div className="pt-2 border-t border-brown/10">
            {isAuthenticated ? (
              <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="flex items-center gap-2 text-sm text-brown py-2 w-full">
                <LogOut size={16} /> Cerrar sesión
              </button>
            ) : (
              <div className="flex flex-col gap-2">
                <Link to="/login" className="btn-ghost w-full justify-center" onClick={() => setMenuOpen(false)}>Iniciar sesión</Link>
                <Link to="/registro" className="btn-primary w-full justify-center" onClick={() => setMenuOpen(false)}>Registrarse</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
