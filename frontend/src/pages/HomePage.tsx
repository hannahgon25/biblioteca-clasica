/**
 * HomePage — página de inicio / landing.
 * Muestra hero, top libros y call to action.
 */
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { bookService } from '../services';
import type { TopBook } from '../types';

export default function HomePage() {
  const [topBooks, setTopBooks] = useState<TopBook[]>([]);

  useEffect(() => {
    bookService.getTopLoaned(6).then(setTopBooks).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen">
      {/* ── HERO ─────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brown-900 via-brown to-brown-700 text-cream">
        {/* Decoración */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 text-9xl font-serif">❝</div>
          <div className="absolute bottom-10 right-10 text-9xl font-serif rotate-180">❝</div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-20 sm:py-28 relative">
          <div className="max-w-2xl">
            <p className="text-mustard text-sm font-medium uppercase tracking-widest mb-4">
              Biblioteca Clásica
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold leading-tight mb-6">
              Las letras que nos llevan a{' '}
              <span className="text-mustard">otros mundos</span>
            </h1>
            <p className="text-cream/70 text-lg mb-10 leading-relaxed">
              Explora la colección de literatura clásica y contemporánea.
              Solicita préstamos, descubre nuevos autores y viaja a otros mundos sin salir de tu casa xD.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/catalogo" className="btn-secondary text-base px-7 py-3">
                Explorar catálogo <ArrowRight size={16} />
              </Link>
              <Link to="/registro" className="btn-ghost text-cream border border-cream/20 text-base px-7 py-3 hover:bg-cream/10">
                Crear cuenta gratis
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── TOP LIBROS ─────────── */}
      {topBooks.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 py-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl text-brown">Más Prestados</h2>
              <p className="text-brown/60 mt-1">Los favoritos de nuestra comunidad lectora</p>
            </div>
            <Link to="/catalogo" className="btn-ghost text-sm hidden sm:flex">
              Ver todo <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {topBooks.map((book, i) => (
              <Link key={book.id} to={`/libro/${book.id}`} className="group">
                <div className="card overflow-hidden group-hover:shadow-card-hover transition-all">
                  <div className="relative">
                    {book.cover_url ? (
                      <img src={book.cover_url} alt={book.title} className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-40 bg-gradient-to-br from-amber-100 to-orange-200 flex items-center justify-center">
                        <BookOpen size={28} className="text-brown/30" />
                      </div>
                    )}
                    {/* Ranking badge */}
                    <div className="absolute top-2 left-2 w-6 h-6 bg-mustard rounded-full flex items-center justify-center text-xs font-bold text-brown">
                      {i + 1}
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-semibold text-brown truncate">{book.title}</p>
                    <p className="text-xs text-brown/50 truncate">{book.author}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star size={10} className="text-mustard fill-mustard" />
                      <span className="text-[10px] text-brown/50">{book.loan_count} préstamos</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Esto va al FINAL  del mismo inciio────────────────────────────────── */}
      <section className="bg-mustard/10 border-t border-mustard/20">
        <div className="max-w-3xl mx-auto px-6 py-14 text-center">
          <h2 className="font-serif text-2xl sm:text-3xl text-brown mb-3">
            ¿Listo para tu próxima lectura?
          </h2>
          <p className="text-brown/60 mb-7">
            Regístrate gratis y tendrás acceso a toda la colección.
            Checa nuestras nuestras páginas.
          </p>
          <Link to="/catalogo" className="btn-primary text-base px-8 py-3">
            <BookOpen size={18} />
            Ver catálogo completo
          </Link>
        </div>
      </section>
    </div>
  );
}
