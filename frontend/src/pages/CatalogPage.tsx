/**
 * CatalogPage — catálogo principal de libros.
 * Búsqueda dinámica, filtro por género, paginación, favoritos.
 */
import { useState, useCallback } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import toast from 'react-hot-toast';
import BookCard from '../components/book/BookCard';
import { Pagination, SkeletonCard, EmptyState } from '../components/ui';
import { useBooks, useGenres } from '../hooks';
import { favoriteService } from '../services';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BookOpen } from 'lucide-react';

export default function CatalogPage() {
  const { isAuthenticated } = useAuth();
  const { data, loading, filters, updateFilters, setPage } = useBooks();
  const { genres }  = useGenres();
  const [search, setSearch]     = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Debounce de búsqueda
  const handleSearch = useCallback(
    (value: string) => {
      setSearch(value);
      const timer = setTimeout(() => updateFilters({ search: value || undefined }), 400);
      return () => clearTimeout(timer);
    },
    [updateFilters],
  );

  const handleToggleFavorite = useCallback(
    async (bookId: string) => {
      if (!isAuthenticated) {
        toast.error('Inicia sesión para guardar favoritos');
        return;
      }
      try {
        const result = await favoriteService.toggle(bookId);
        toast.success(result.is_favorite ? '♥ Agregado a favoritos' : 'Eliminado de favoritos');
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
    },
    [isAuthenticated],
  );

  const clearFilters = () => {
    setSearch('');
    updateFilters({ search: undefined, genre_id: undefined, available_only: false });
  };

  const activeFilters = filters.search || filters.genre_id || filters.available_only;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl text-brown mb-2">Catálogo de Libros</h1>
        <p className="text-brown/60">
          {data ? `${data.total} libros disponibles` : 'Explorando la colección...'}
        </p>
      </div>

      {/* Barra de búsqueda + filtros */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Buscador */}
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brown/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Buscar por título o autor..."
            className="input-field pl-9"
          />
          {search && (
            <button onClick={() => handleSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-brown/40 hover:text-brown">
              <X size={14} />
            </button>
          )}
        </div>

        {/* Toggle filtros */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-ghost gap-2 ${activeFilters ? 'bg-mustard/15 text-mustard-600' : ''}`}
        >
          <SlidersHorizontal size={15} />
          Filtros
          {activeFilters && <span className="w-2 h-2 bg-mustard rounded-full" />}
        </button>
      </div>

      {/* Panel de filtros */}
      {showFilters && (
        <div className="card p-4 mb-6 flex flex-wrap gap-4 items-center animate-fade-in">
          {/* Género */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-brown/70">Género:</label>
            <select
              value={filters.genre_id ?? ''}
              onChange={(e) => updateFilters({ genre_id: e.target.value || undefined })}
              className="input-field py-1.5 w-auto min-w-[160px]"
            >
              <option value="">Todos los géneros</option>
              {genres.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>

          {/* Solo disponibles */}
          <label className="flex items-center gap-2 text-sm text-brown/70 cursor-pointer">
            <input
              type="checkbox"
              checked={!!filters.available_only}
              onChange={(e) => updateFilters({ available_only: e.target.checked || undefined })}
              className="w-4 h-4 accent-mustard-500"
            />
            Solo disponibles
          </label>

          {/* Limpiar */}
          {activeFilters && (
            <button onClick={clearFilters} className="btn-ghost text-sm py-1.5 px-3 ml-auto text-red-500 hover:text-red-600">
              <X size={13} /> Limpiar filtros
            </button>
          )}
        </div>
      )}

      {/* Grid de libros */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : data?.items.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={48} />}
          title="No se encontraron libros"
          description="Intenta con otro término de búsqueda o quita los filtros activos"
          action={activeFilters ? <button onClick={clearFilters} className="btn-secondary">Limpiar filtros</button> : undefined}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {data?.items.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onToggleFavorite={isAuthenticated ? handleToggleFavorite : undefined}
                showFavorite={isAuthenticated}
              />
            ))}
          </div>

          {data && (
            <Pagination
              page={data.page}
              totalPages={data.total_pages}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
