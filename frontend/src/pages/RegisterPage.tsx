/**
 * RegisterPage — página de registro de nuevos usuarios.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BookOpen, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

interface FormState {
  first_name: string; last_name: string;
  email: string; password: string; confirmPassword: string;
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm]       = useState<FormState>({ first_name: '', last_name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors]   = useState<Partial<FormState>>({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const validate = () => {
    const e: Partial<FormState> = {};
    if (!form.first_name.trim()) e.first_name = 'Nombre requerido';
    if (!form.last_name.trim())  e.last_name  = 'Apellido requerido';
    if (!form.email) e.email = 'Correo requerido';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Correo inválido';
    if (!form.password) e.password = 'Contraseña requerida';
    else if (form.password.length < 8) e.password = 'Mínimo 8 caracteres';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Las contraseñas no coinciden';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register({
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        password: form.password,
      });
      toast.success('¡Cuenta creada! Bienvenido a Biblioteca Clásica');
      navigate('/catalogo');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const f = (field: keyof FormState) => ({
    value: form[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: e.target.value }),
  });

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-brown rounded-2xl mb-4">
            <BookOpen size={24} className="text-cream" />
          </div>
          <h1 className="font-serif text-3xl text-brown mb-1">Crear cuenta</h1>
          <p className="text-sm text-brown/60">Únete a la Biblioteca Clásica</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="input-label">Nombre</label>
                <input {...f('first_name')} className="input-field" placeholder="Ana" />
                {errors.first_name && <p className="text-xs text-red-500 mt-1">{errors.first_name}</p>}
              </div>
              <div>
                <label className="input-label">Apellido</label>
                <input {...f('last_name')} className="input-field" placeholder="García" />
                {errors.last_name && <p className="text-xs text-red-500 mt-1">{errors.last_name}</p>}
              </div>
            </div>

            <div>
              <label className="input-label">Correo electrónico</label>
              <input type="email" {...f('email')} className="input-field" placeholder="tu@correo.com" />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="input-label">Contraseña</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} {...f('password')} className="input-field pr-10" placeholder="Mín. 8 caracteres" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-brown/40 hover:text-brown">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
            </div>

            <div>
              <label className="input-label">Confirmar contraseña</label>
              <input type="password" {...f('confirmPassword')} className="input-field" placeholder="Repite tu contraseña" />
              {errors.confirmPassword && <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-1">
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <p className="text-center text-sm text-brown/60 mt-5">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-brown font-medium hover:text-mustard-600 transition-colors">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
