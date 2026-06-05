/**
 * FavoritesPage — libros marcados como favoritos.
 */
import { Heart } from 'lucide-react';
import BookCard from '../components/book/BookCard';
import { EmptyState, Spinner } from '../components/ui';
import { useFavorites } from '../hooks';
import { Link } from 'react-router-dom';

export default function FavoritesPage() {
  const { favorites, loading, toggle } = useFavorites();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Heart size={24} className="text-red-400" fill="currentColor" />
        <h1 className="font-serif text-3xl text-brown">Mis Favoritos</h1>
        {favorites.length > 0 && (
          <span className="text-sm text-brown/50">({favorites.length} libros)</span>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size={32} /></div>
      ) : favorites.length === 0 ? (
        <EmptyState
          icon={<Heart size={48} />}
          title="No tienes favoritos aún"
          description="Explora el catálogo y guarda los libros que más te interesen"
          action={<Link to="/catalogo" className="btn-primary">Explorar catálogo</Link>}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {favorites.map((book) => (
            <BookCard
              key={book.id}
              book={{ ...book, is_favorite: true }}
              onToggleFavorite={toggle}
              showFavorite
            />
          ))}
        </div>
      )}
    </div>
  );
}
