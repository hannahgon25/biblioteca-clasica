/**
 * BookDetailPage — detalle completo de un libro.
 * Muestra info, disponibilidad y permite solicitar préstamo.
 */
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, BookOpen, Calendar, Globe, Hash } from 'lucide-react';
import toast from 'react-hot-toast';
import { useBook } from '../hooks';
import { AvailabilityBadge, Spinner } from '../components/ui';
import { loanService, favoriteService } from '../services';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { book, loading } = useBook(id!);
  const [requesting, setRequesting] = useState(false);
  const [isFav, setIsFav] = useState<boolean | null>(null);

  const currentFav = isFav !== null ? isFav : (book?.is_favorite ?? false);

  const handleRequestLoan = async () => {
    if (!isAuthenticated) { toast.error('Inicia sesión para solicitar un préstamo'); return; }
    if (!book) return;
    setRequesting(true);
    try {
      await loanService.requestLoan(book.id);
      toast.success('¡Solicitud enviada! El bibliotecario la revisará pronto.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setRequesting(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) { toast.error('Inicia sesión para guardar favoritos'); return; }
    if (!book) return;
    try {
      const result = await favoriteService.toggle(book.id);
      setIsFav(result.is_favorite);
      toast.success(result.is_favorite ? '♥ Agregado a favoritos' : 'Eliminado de favoritos');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size={32} />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h2 className="font-serif text-2xl text-brown mb-3">Libro no encontrado</h2>
        <button onClick={() => navigate('/catalogo')} className="btn-primary">Volver al catálogo</button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <button onClick={() => navigate(-1)} className="btn-ghost text-sm mb-6 -ml-2">
        <ArrowLeft size={16} /> Volver al catálogo
      </button>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Portada */}
        <div className="md:col-span-1">
          {book.cover_url ? (
            <img src={book.cover_url} alt={book.title} className="w-full rounded-2xl shadow-card-hover object-cover" />
          ) : (
            <div className="w-full aspect-[2/3] bg-gradient-to-br from-amber-100 to-orange-200 rounded-2xl
                            flex flex-col items-center justify-center gap-3">
              <BookOpen size={48} className="text-brown/30" />
              <p className="text-sm text-brown/40 px-4 text-center">{book.title}</p>
            </div>
          )}

          {/* Acciones */}
          <div className="mt-4 space-y-3">
            <button
              onClick={handleRequestLoan}
              disabled={requesting || book.available_copies === 0}
              className="btn-primary w-full justify-center py-3"
            >
              {requesting ? 'Enviando...' : book.available_copies === 0 ? 'No disponible' : 'Solicitar préstamo'}
            </button>

            <button
              onClick={handleToggleFavorite}
              className={`btn-ghost w-full justify-center py-2.5 ${currentFav ? 'text-red-500' : ''}`}
            >
              <Heart size={16} fill={currentFav ? 'currentColor' : 'none'} />
              {currentFav ? 'En favoritos' : 'Agregar a favoritos'}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="md:col-span-2">
          {/* Género */}
          {book.genre_name && (
            <span className="text-sm text-mustard-600 font-medium uppercase tracking-wide">
              {book.genre_name}
            </span>
          )}

          {/* Título */}
          <h1 className="font-serif text-3xl sm:text-4xl text-brown mt-1 mb-2 leading-tight">
            {book.title}
          </h1>

          {/* Autor */}
          <p className="text-lg text-brown/70 mb-4">{book.author}</p>

          {/* Disponibilidad */}
          <div className="flex items-center gap-3 mb-6">
            <AvailabilityBadge available={book.available_copies} total={book.total_copies} />
            <span className="text-sm text-brown/50">
              {book.available_copies} de {book.total_copies} ejemplares
            </span>
          </div>

          {/* Descripción */}
          {book.description && (
            <div className="mb-8">
              <h2 className="font-serif text-lg text-brown mb-2">Sinopsis</h2>
              <p className="text-brown/70 leading-relaxed">{book.description}</p>
            </div>
          )}

          {/* Detalles */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: <Calendar size={15} />, label: 'Publicación', value: book.published_year?.toString() },
              { icon: <Globe size={15} />, label: 'Idioma', value: book.language },
              { icon: <BookOpen size={15} />, label: 'Páginas', value: book.pages?.toString() },
              { icon: <Hash size={15} />, label: 'ISBN', value: book.isbn },
            ]
              .filter((d) => d.value)
              .map((d) => (
                <div key={d.label} className="flex items-start gap-2">
                  <span className="text-brown/40 mt-0.5">{d.icon}</span>
                  <div>
                    <p className="text-xs text-brown/50 uppercase tracking-wide">{d.label}</p>
                    <p className="text-sm font-medium text-brown">{d.value}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
