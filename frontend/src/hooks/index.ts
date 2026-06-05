/**
 * Custom hooks — encapsulan lógica de fetching y estado local.
 */
import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { bookService, loanService, genreService, favoriteService } from '../services';
import { getErrorMessage } from '../services/api';
import type { Book, BookListResponse, BookFilters, Loan, Genre, LoanStats } from '../types';

// ── CATÁLOGO DE LIBROS ────────────────────────────────────
export function useBooks(initialFilters: BookFilters = {}) {
  const [data, setData]       = useState<BookListResponse | null>(null);
  const [filters, setFilters] = useState<BookFilters>({ page: 1, page_size: 12, ...initialFilters });
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const result = await bookService.getCatalog(filters);
      setData(result);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetch(); }, [fetch]);

  const updateFilters = useCallback((newFilters: Partial<BookFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters, page: 1 }));
  }, []);

  const setPage = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  return { data, loading, filters, updateFilters, setPage, refetch: fetch };
}

// ── DETALLE DE LIBRO ──────────────────────────────────────
export function useBook(id: string) {
  const [book, setBook]     = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    bookService.getById(id)
      .then(setBook)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  return { book, loading };
}

// ── GÉNEROS ───────────────────────────────────────────────
export function useGenres() {
  const [genres, setGenres]   = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    genreService.getAll()
      .then(setGenres)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return { genres, loading };
}

// ── MIS PRÉSTAMOS ─────────────────────────────────────────
export function useMyLoans() {
  const [loans, setLoans]     = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const result = await loanService.myLoans();
      setLoans(result);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const returnBook = useCallback(async (loanId: string) => {
    try {
      await loanService.returnBook(loanId);
      toast.success('Libro devuelto correctamente');
      await fetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, [fetch]);

  return { loans, loading, returnBook, refetch: fetch };
}

// ── ADMIN: TODOS LOS PRÉSTAMOS ────────────────────────────
export function useAllLoans(statusFilter?: string) {
  const [loans, setLoans]     = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const result = await loanService.getAllLoans(statusFilter);
      setLoans(result);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { fetch(); }, [fetch]);

  const approve = useCallback(async (loanId: string, dueDate: string) => {
    try {
      await loanService.approveLoan(loanId, dueDate);
      toast.success('Préstamo aprobado');
      await fetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, [fetch]);

  const reject = useCallback(async (loanId: string, notes?: string) => {
    try {
      await loanService.rejectLoan(loanId, notes);
      toast.success('Solicitud rechazada');
      await fetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, [fetch]);

  const returnBook = useCallback(async (loanId: string) => {
    try {
      await loanService.returnBook(loanId);
      toast.success('Devolución registrada');
      await fetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, [fetch]);

  return { loans, loading, approve, reject, returnBook, refetch: fetch };
}

// ── ESTADÍSTICAS ──────────────────────────────────────────
export function useLoanStats() {
  const [stats, setStats]     = useState<LoanStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loanService.getStats()
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return { stats, loading };
}

// ── FAVORITOS ─────────────────────────────────────────────
export function useFavorites() {
  const [favorites, setFavorites] = useState<Book[]>([]);
  const [loading, setLoading]     = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const result = await favoriteService.getAll();
      setFavorites(result);
    } catch {
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const toggle = useCallback(async (bookId: string) => {
    try {
      const result = await favoriteService.toggle(bookId);
      toast.success(result.is_favorite ? 'Agregado a favoritos' : 'Eliminado de favoritos');
      await fetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, [fetch]);

  return { favorites, loading, toggle, refetch: fetch };
}
