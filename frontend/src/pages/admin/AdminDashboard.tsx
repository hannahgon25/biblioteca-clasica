/**
 * AdminDashboard — panel administrativo completo.
 * Tabs: Estadísticas | Préstamos | Libros | Géneros
 */
import { useState } from 'react';
import {
  LayoutDashboard, BookOpen, BookMarked, Tags,
  Clock, CheckCircle, XCircle, RefreshCw,
  Plus, Pencil, Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  StatCard, LoanStatusBadge, Modal, SkeletonRow, EmptyState
} from '../../components/ui';
import BookForm from '../../components/book/BookForm';
import { useAllLoans, useLoanStats, useBooks, useGenres } from '../../hooks';
import { bookService, genreService } from '../../services';
import { getErrorMessage } from '../../services/api';
import type { Book, BookCreatePayload } from '../../types';

type Tab = 'stats' | 'loans' | 'books' | 'genres';

export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>('stats');
  const [loanStatusFilter, setLoanStatusFilter] = useState<string>('');

  // Datos
  const { stats }          = useLoanStats();
  const { loans, loading: loansLoading, approve, reject, returnBook } = useAllLoans(loanStatusFilter || undefined);
  const { data: booksData, loading: booksLoading, refetch: refetchBooks } = useBooks({ page_size: 50 });
  const { genres, loading: genresLoading } = useGenres();

  // Modal libro
  const [bookModal, setBookModal]     = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [bookLoading, setBookLoading] = useState(false);

  // Modal aprobación
  const [approveModal, setApproveModal] = useState<string | null>(null);
  const [dueDate, setDueDate]           = useState('');

  // Modal género
  const [genreModal, setGenreModal] = useState(false);
  const [newGenre, setNewGenre]     = useState({ name: '', description: '' });

  // ── LIBROS ────────────────────────────────────────────
  const handleSaveBook = async (data: BookCreatePayload) => {
    setBookLoading(true);
    try {
      if (editingBook) {
        await bookService.update(editingBook.id, data);
        toast.success('Libro actualizado');
      } else {
        await bookService.create(data);
        toast.success('Libro registrado');
      }
      setBookModal(false);
      setEditingBook(null);
      refetchBooks();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBookLoading(false);
    }
  };

  const handleDeleteBook = async (book: Book) => {
    if (!confirm(`¿Eliminar "${book.title}"? Esta acción no se puede deshacer.`)) return;
    try {
      await bookService.delete(book.id);
      toast.success('Libro eliminado');
      refetchBooks();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  // ── PRÉSTAMOS ─────────────────────────────────────────
  const handleApprove = async () => {
    if (!approveModal || !dueDate) return;
    await approve(approveModal, new Date(dueDate).toISOString());
    setApproveModal(null);
    setDueDate('');
  };

  // ── GÉNEROS ───────────────────────────────────────────
  const handleCreateGenre = async () => {
    if (!newGenre.name.trim()) { toast.error('El nombre es obligatorio'); return; }
    try {
      await genreService.create(newGenre.name, newGenre.description);
      toast.success('Género creado');
      setGenreModal(false);
      setNewGenre({ name: '', description: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'stats',  label: 'Estadísticas', icon: <LayoutDashboard size={15} /> },
    { key: 'loans',  label: 'Préstamos',    icon: <BookMarked size={15} /> },
    { key: 'books',  label: 'Libros',       icon: <BookOpen size={15} /> },
    { key: 'genres', label: 'Géneros',      icon: <Tags size={15} /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-serif text-3xl text-brown mb-6">Dashboard Administrativo</h1>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-brown/10 mb-8 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg whitespace-nowrap
                        border-b-2 transition-all -mb-px
                        ${tab === t.key
                          ? 'border-mustard text-brown bg-mustard/8'
                          : 'border-transparent text-brown/60 hover:text-brown hover:bg-brown/4'
                        }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* ── TAB: ESTADÍSTICAS ─────────────────────────── */}
      {tab === 'stats' && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Pendientes"  value={stats?.pending_count  ?? '—'} icon={<Clock size={18} />}       color="mustard" />
            <StatCard label="Activos"     value={stats?.active_count   ?? '—'} icon={<CheckCircle size={18} />} color="serenity" />
            <StatCard label="Devueltos"   value={stats?.returned_count ?? '—'} icon={<RefreshCw size={18} />}   color="green" />
            <StatCard label="Total"       value={stats?.total_count    ?? '—'} icon={<BookMarked size={18} />}   color="brown" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard label="Libros en catálogo" value={booksData?.total ?? '—'} icon={<BookOpen size={18} />} color="brown" />
            <StatCard label="Géneros"             value={genres.length}           icon={<Tags size={18} />}     color="mustard" />
            <StatCard label="Vencidos"            value={stats?.overdue_count ?? '—'} icon={<XCircle size={18} />} color="red" />
          </div>
        </div>
      )}

      {/* ── TAB: PRÉSTAMOS ────────────────────────────── */}
      {tab === 'loans' && (
        <div className="animate-fade-in">
          {/* Filtro */}
          <div className="flex gap-2 mb-5 flex-wrap">
            {['', 'pending', 'active', 'returned', 'rejected', 'overdue'].map((s) => (
              <button
                key={s}
                onClick={() => setLoanStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                            ${loanStatusFilter === s
                              ? 'bg-brown text-cream'
                              : 'bg-brown/8 text-brown hover:bg-brown/15'
                            }`}
              >
                {s === '' ? 'Todos' : { pending: 'Pendientes', active: 'Activos', returned: 'Devueltos', rejected: 'Rechazados', overdue: 'Vencidos' }[s]}
              </button>
            ))}
          </div>

          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-cream-200 border-b border-brown/8">
                <tr>
                  {['Libro', 'Usuario', 'Estado', 'Solicitado', 'Vence', 'Acciones'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-brown/60 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-brown/6">
                {loansLoading ? (
                  Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                ) : loans.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-brown/50">No hay préstamos</td></tr>
                ) : (
                  loans.map((loan) => (
                    <tr key={loan.id} className="hover:bg-cream-200/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium text-brown truncate max-w-[180px]">{loan.book_title}</div>
                        <div className="text-xs text-brown/50">{loan.book_author}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-brown">{loan.user_name}</div>
                        <div className="text-xs text-brown/50">{loan.user_email}</div>
                      </td>
                      <td className="px-4 py-3"><LoanStatusBadge status={loan.status} /></td>
                      <td className="px-4 py-3 text-brown/60">{new Date(loan.requested_at).toLocaleDateString('es-MX')}</td>
                      <td className="px-4 py-3 text-brown/60">{loan.due_date ? new Date(loan.due_date).toLocaleDateString('es-MX') : '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1.5">
                          {loan.status === 'pending' && (
                            <>
                              <button onClick={() => setApproveModal(loan.id)} className="btn-secondary text-xs py-1 px-2">Aprobar</button>
                              <button onClick={() => reject(loan.id)} className="btn-danger text-xs py-1 px-2">Rechazar</button>
                            </>
                          )}
                          {loan.status === 'active' && (
                            <button onClick={() => returnBook(loan.id)} className="btn-ghost text-xs py-1 px-2">Devolver</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB: LIBROS ───────────────────────────────── */}
      {tab === 'books' && (
        <div className="animate-fade-in">
          <div className="flex justify-between items-center mb-5">
            <h2 className="font-serif text-xl text-brown">Gestión de Libros ({booksData?.total ?? 0})</h2>
            <button onClick={() => { setEditingBook(null); setBookModal(true); }} className="btn-primary">
              <Plus size={15} /> Agregar libro
            </button>
          </div>

          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-cream-200 border-b border-brown/8">
                <tr>
                  {['Título', 'Autor', 'Género', 'Copias', 'Disponibles', 'Acciones'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-brown/60 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-brown/6">
                {booksLoading ? (
                  Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
                ) : (booksData?.items ?? []).map((book) => (
                  <tr key={book.id} className="hover:bg-cream-200/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-brown max-w-[200px] truncate">{book.title}</div>
                    </td>
                    <td className="px-4 py-3 text-brown/70">{book.author}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs bg-mustard/15 text-mustard-600 px-2 py-0.5 rounded-full">{book.genre_name}</span>
                    </td>
                    <td className="px-4 py-3 text-brown/70">{book.total_copies}</td>
                    <td className="px-4 py-3">
                      <span className={book.available_copies === 0 ? 'text-red-500 font-medium' : 'text-green-600 font-medium'}>
                        {book.available_copies}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button onClick={() => { setEditingBook(book); setBookModal(true); }} className="btn-ghost py-1 px-2 text-xs">
                          <Pencil size={13} /> Editar
                        </button>
                        <button onClick={() => handleDeleteBook(book)} className="btn-danger py-1 px-2 text-xs">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB: GÉNEROS ──────────────────────────────── */}
      {tab === 'genres' && (
        <div className="animate-fade-in">
          <div className="flex justify-between items-center mb-5">
            <h2 className="font-serif text-xl text-brown">Géneros Literarios</h2>
            <button onClick={() => setGenreModal(true)} className="btn-primary">
              <Plus size={15} /> Nuevo género
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {genres.map((g) => (
              <div key={g.id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-brown">{g.name}</p>
                  {g.description && <p className="text-xs text-brown/50 mt-0.5 line-clamp-1">{g.description}</p>}
                </div>
                <button onClick={async () => { await genreService.delete(g.id); toast.success('Género eliminado'); }}
                        className="p-1.5 text-brown/40 hover:text-red-500 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── MODAL: LIBRO ──────────────────────────────── */}
      <Modal isOpen={bookModal} onClose={() => { setBookModal(false); setEditingBook(null); }}
             title={editingBook ? 'Editar libro' : 'Registrar nuevo libro'}>
        <BookForm
          initialData={editingBook ?? undefined}
          onSubmit={handleSaveBook}
          onCancel={() => { setBookModal(false); setEditingBook(null); }}
          isLoading={bookLoading}
        />
      </Modal>

      {/* ── MODAL: APROBAR PRÉSTAMO ────────────────────── */}
      <Modal isOpen={!!approveModal} onClose={() => setApproveModal(null)} title="Aprobar préstamo">
        <div className="space-y-4">
          <div>
            <label className="input-label">Fecha límite de devolución *</label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                   className="input-field" min={new Date().toISOString().split('T')[0]} />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setApproveModal(null)} className="btn-ghost">Cancelar</button>
            <button onClick={handleApprove} disabled={!dueDate} className="btn-secondary">Confirmar</button>
          </div>
        </div>
      </Modal>

      {/* ── MODAL: NUEVO GÉNERO ────────────────────────── */}
      <Modal isOpen={genreModal} onClose={() => setGenreModal(false)} title="Nuevo género literario">
        <div className="space-y-4">
          <div>
            <label className="input-label">Nombre *</label>
            <input value={newGenre.name} onChange={(e) => setNewGenre({ ...newGenre, name: e.target.value })}
                   className="input-field" placeholder="Ciencia Ficción" />
          </div>
          <div>
            <label className="input-label">Descripción</label>
            <input value={newGenre.description} onChange={(e) => setNewGenre({ ...newGenre, description: e.target.value })}
                   className="input-field" placeholder="Descripción breve..." />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setGenreModal(false)} className="btn-ghost">Cancelar</button>
            <button onClick={handleCreateGenre} className="btn-primary">Crear género</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
