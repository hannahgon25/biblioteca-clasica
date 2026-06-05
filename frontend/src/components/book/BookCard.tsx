/**
 * BookCard — tarjeta visual del catálogo.
 * Muestra portada, título, autor, género y disponibilidad.
 */
import { Link } from 'react-router-dom';
import { Heart, BookOpen } from 'lucide-react';
import { AvailabilityBadge } from '../ui';
import type { Book } from '../../types';

// Gradientes de fondo cuando no hay cover_url
const COVER_GRADIENTS = [
  'from-amber-100 to-orange-200',
  'from-blue-100 to-indigo-200',
  'from-green-100 to-emerald-200',
  'from-purple-100 to-violet-200',
  'from-rose-100 to-pink-200',
  'from-yellow-100 to-amber-200',
  'from-cyan-100 to-sky-200',
];

function coverGradient(id: string): string {
  const idx = id.charCodeAt(0) % COVER_GRADIENTS.length;
  return COVER_GRADIENTS[idx];
}

interface BookCardProps {
  book: Book;
  onToggleFavorite?: (bookId: string) => void;
  showFavorite?: boolean;
}

export default function BookCard({ book, onToggleFavorite, showFavorite = true }: BookCardProps) {
  return (
    <div className="card group flex flex-col overflow-hidden">
      {/* Portada */}
      <Link to={`/libro/${book.id}`} className="relative block overflow-hidden">
        {book.cover_url ? (
          <img
            src={book.cover_url}
            alt={`Portada de ${book.title}`}
            className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div
            className={`w-full h-52 bg-gradient-to-br ${coverGradient(book.id)}
                        flex flex-col items-center justify-center gap-2
                        group-hover:scale-105 transition-transform duration-300`}
          >
            <BookOpen size={32} className="text-brown/40" />
            <p className="text-xs text-brown/40 font-medium px-4 text-center line-clamp-2">
              {book.title}
            </p>
          </div>
        )}

        {/* Overlay de disponibilidad */}
        <div className="absolute top-2 left-2">
          <AvailabilityBadge available={book.available_copies} total={book.total_copies} />
        </div>

        {/* Botón favorito */}
        {showFavorite && onToggleFavorite && (
          <button
            onClick={(e) => { e.preventDefault(); onToggleFavorite(book.id); }}
            className={`absolute top-2 right-2 w-8 h-8 rounded-full
                        flex items-center justify-center backdrop-blur-sm
                        transition-all duration-150 active:scale-90
                        ${book.is_favorite
                          ? 'bg-red-500 text-white'
                          : 'bg-white/80 text-brown/50 hover:text-red-500'
                        }`}
            title={book.is_favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          >
            <Heart size={14} fill={book.is_favorite ? 'currentColor' : 'none'} />
          </button>
        )}
      </Link>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        {/* Género */}
        {book.genre_name && (
          <span className="text-[11px] text-mustard-600 font-medium uppercase tracking-wide mb-1">
            {book.genre_name}
          </span>
        )}

        {/* Título */}
        <Link to={`/libro/${book.id}`}>
          <h3 className="font-serif text-base font-semibold text-brown leading-snug
                         hover:text-mustard-600 transition-colors line-clamp-2 mb-1">
            {book.title}
          </h3>
        </Link>

        {/* Autor */}
        <p className="text-sm text-brown/60 mb-2">{book.author}</p>

        {/* Año y páginas */}
        <div className="flex items-center gap-3 text-xs text-brown/40 mt-auto pt-3 border-t border-brown/8">
          {book.published_year && <span>{book.published_year}</span>}
          {book.pages && <span>{book.pages} págs.</span>}
          <span className="ml-auto">{book.language}</span>
        </div>
      </div>
    </div>
  );
}
