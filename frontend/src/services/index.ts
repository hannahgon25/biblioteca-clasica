/**
 * Servicios de la API — funciones que consumen los endpoints REST.
 * Separadas por dominio: auth, books, loans, genres, favorites.
 */
import { api } from './api';
import type {
  LoginPayload, RegisterPayload, TokenResponse, User,
  Book, BookListResponse, BookFilters, BookCreatePayload, BookUpdatePayload,
  Loan, LoanStats, Genre, TopBook,
} from '../types';

// ── AUTH ─────────────────────────────────────────────────
export const authService = {
  register: (data: RegisterPayload) =>
    api.post<User>('/auth/register', data).then((r) => r.data),

  login: (data: LoginPayload) =>
    api.post<TokenResponse>('/auth/login', data).then((r) => r.data),

  me: () =>
    api.get<User>('/auth/me').then((r) => r.data),

  updateMe: (data: { first_name?: string; last_name?: string }) =>
    api.patch<User>('/auth/me', data).then((r) => r.data),
};

// ── GÉNEROS ──────────────────────────────────────────────
export const genreService = {
  getAll: () =>
    api.get<Genre[]>('/genres/').then((r) => r.data),

  create: (name: string, description?: string) =>
    api.post<Genre>('/genres/', { name, description }).then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/genres/${id}`),
};

// ── LIBROS ───────────────────────────────────────────────
export const bookService = {
  getCatalog: (filters: BookFilters = {}) => {
    const params: Record<string, unknown> = {};
    if (filters.page) params.page = filters.page;
    if (filters.page_size) params.page_size = filters.page_size;
    if (filters.search) params.search = filters.search;
    if (filters.genre_id) params.genre_id = filters.genre_id;
    if (filters.available_only) params.available_only = filters.available_only;
    return api.get<BookListResponse>('/books/', { params }).then((r) => r.data);
  },

  getById: (id: string) =>
    api.get<Book>(`/books/${id}`).then((r) => r.data),

  create: (data: BookCreatePayload) =>
    api.post<Book>('/books/', data).then((r) => r.data),

  update: (id: string, data: BookUpdatePayload) =>
    api.patch<Book>(`/books/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/books/${id}`),

  getTopLoaned: (limit = 5) =>
    api.get<TopBook[]>('/books/stats/top-loaned', { params: { limit } }).then((r) => r.data),
};

// ── PRÉSTAMOS ────────────────────────────────────────────
export const loanService = {
  requestLoan: (book_id: string) =>
    api.post<Loan>('/loans/', { book_id }).then((r) => r.data),

  myLoans: () =>
    api.get<Loan[]>('/loans/my').then((r) => r.data),

  returnBook: (loan_id: string) =>
    api.post<Loan>(`/loans/${loan_id}/return`).then((r) => r.data),

  // Admin
  getAllLoans: (status?: string, page = 1, page_size = 20) =>
    api
      .get<Loan[]>('/loans/', { params: { status, page, page_size } })
      .then((r) => r.data),

  approveLoan: (loan_id: string, due_date: string, notes?: string) =>
    api
      .post<Loan>(`/loans/${loan_id}/approve`, { due_date, notes })
      .then((r) => r.data),

  rejectLoan: (loan_id: string, notes?: string) =>
    api.post<Loan>(`/loans/${loan_id}/reject`, { notes }).then((r) => r.data),

  getStats: () =>
    api.get<LoanStats>('/loans/stats/summary').then((r) => r.data),
};

// ── FAVORITOS ────────────────────────────────────────────
export const favoriteService = {
  getAll: () =>
    api.get<Book[]>('/favorites/').then((r) => r.data),

  toggle: (book_id: string) =>
    api
      .post<{ is_favorite: boolean }>(`/favorites/${book_id}/toggle`)
      .then((r) => r.data),
};
