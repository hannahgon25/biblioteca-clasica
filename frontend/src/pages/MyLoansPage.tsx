/**
 * MyLoansPage — historial de préstamos del usuario.
 */
import { BookMarked } from 'lucide-react';
import { LoanStatusBadge, EmptyState, Spinner } from '../components/ui';
import { useMyLoans } from '../hooks';
import { Link } from 'react-router-dom';

export default function MyLoansPage() {
  const { loans, loading, returnBook } = useMyLoans();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-serif text-3xl text-brown mb-6">Mis Préstamos</h1>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size={32} /></div>
      ) : loans.length === 0 ? (
        <EmptyState
          icon={<BookMarked size={48} />}
          title="No tienes préstamos"
          description="Explora el catálogo y solicita tu primer libro"
          action={<Link to="/catalogo" className="btn-primary">Ir al catálogo</Link>}
        />
      ) : (
        <div className="space-y-4">
          {loans.map((loan) => (
            <div key={loan.id} className="card p-5 flex gap-4">
              {/* Cover mini */}
              <div className="w-14 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-brown/8 flex items-center justify-center">
                {loan.book_cover_url ? (
                  <img src={loan.book_cover_url} alt={loan.book_title ?? ''} className="w-full h-full object-cover" />
                ) : (
                  <BookMarked size={20} className="text-brown/30" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link to={`/libro/${loan.book_id}`}>
                      <h3 className="font-serif text-base font-semibold text-brown hover:text-mustard-600 transition-colors truncate">
                        {loan.book_title}
                      </h3>
                    </Link>
                    <p className="text-sm text-brown/60">{loan.book_author}</p>
                  </div>
                  <LoanStatusBadge status={loan.status} />
                </div>

                <div className="mt-3 flex flex-wrap gap-4 text-xs text-brown/50">
                  <span>Solicitado: {new Date(loan.requested_at).toLocaleDateString('es-MX')}</span>
                  {loan.due_date && (
                    <span>Fecha límite: <span className={new Date(loan.due_date) < new Date() && loan.status === 'active' ? 'text-red-500 font-medium' : ''}>
                      {new Date(loan.due_date).toLocaleDateString('es-MX')}
                    </span></span>
                  )}
                  {loan.returned_at && (
                    <span>Devuelto: {new Date(loan.returned_at).toLocaleDateString('es-MX')}</span>
                  )}
                </div>

                {loan.notes && (
                  <p className="text-xs text-brown/50 mt-1 italic">"{loan.notes}"</p>
                )}
              </div>

              {/* Acción devolver */}
              {loan.status === 'active' && (
                <div className="flex-shrink-0 flex items-start pt-1">
                  <button
                    onClick={() => returnBook(loan.id)}
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    Devolver
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
