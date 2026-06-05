/**
 * LoginPage — página de inicio de sesión.
 * Validación frontend + llamada al AuthContext.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BookOpen, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate   = useNavigate();

  const [form, setForm]         = useState({ email: '', password: '' });
  const [errors, setErrors]     = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  const validate = () => {
    const e: typeof errors = {};
    if (!form.email) e.email = 'El correo es obligatorio';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Correo inválido';
    if (!form.password) e.password = 'La contraseña es obligatoria';
    else if (form.password.length < 8) e.password = 'Mínimo 8 caracteres';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(form);
      toast.success('¡Bienvenido de vuelta!');
      navigate('/catalogo');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-slide-up">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-brown rounded-2xl mb-4">
            <BookOpen size={24} className="text-cream" />
          </div>
          <h1 className="font-serif text-3xl text-brown mb-1">Bienvenido</h1>
          <p className="text-sm text-brown/60">Inicia sesión para explorar el catálogo</p>
        </div>

        {/* Card */}
        <div className="card p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Email */}
            <div>
              <label className="input-label">Correo electrónico</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
                placeholder="tu@correo.com"
              />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="input-label">Contraseña</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-field pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brown/40 hover:text-brown"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? 'Entrando...' : 'Iniciar sesión'}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-5 p-3 bg-mustard/10 rounded-xl text-xs text-brown/70 space-y-1">
            <p className="font-medium text-brown/80">Credenciales de demo:</p>
            <p>Admin: <span className="font-mono">admin@biblioteca.com</span> / <span className="font-mono">Admin1234!</span></p>
            <p>Lector: <span className="font-mono">lector@example.com</span> / <span className="font-mono">User1234!</span></p>
          </div>

          <p className="text-center text-sm text-brown/60 mt-5">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="text-brown font-medium hover:text-mustard-600 transition-colors">
              Regístrate aquí
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
