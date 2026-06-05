// ============================================================
//  Biblioteca Clásica — Tipos TypeScript
// ============================================================

// ── USUARIO ──────────────────────────────────────────────
export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

// ── GÉNERO ───────────────────────────────────────────────
export interface Genre {
  id: string;
  name: string;
  description: string | null;
}

// ── LIBRO ────────────────────────────────────────────────
export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string | null;
  genre_id: string;
  genre_name: string | null;
  description: string | null;
  cover_url: string | null;
  published_year: number | null;
  total_copies: number;
  available_copies: number;
  language: string;
  pages: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  is_favorite?: boolean;
}

export interface BookListResponse {
  items: Book[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface BookFilters {
  page?: number;
  page_size?: number;
  search?: string;
  genre_id?: string;
  available_only?: boolean;
}

export interface BookCreatePayload {
  title: string;
  author: string;
  isbn?: string;
  genre_id: string;
  description?: string;
  cover_url?: string;
  published_year?: number;
  total_copies: number;
  language?: string;
  pages?: number;
}

export type BookUpdatePayload = Partial<BookCreatePayload & { is_active: boolean }>;

// ── PRÉSTAMO ─────────────────────────────────────────────
export type LoanStatus = 'pending' | 'active' | 'returned' | 'overdue' | 'rejected';

export interface Loan {
  id: string;
  user_id: string;
  book_id: string;
  status: LoanStatus;
  requested_at: string;
  approved_at: string | null;
  due_date: string | null;
  returned_at: string | null;
  notes: string | null;
  approved_by: string | null;
  // Expandidos
  book_title: string | null;
  book_author: string | null;
  book_cover_url: string | null;
  user_name: string | null;
  user_email: string | null;
}

export interface LoanStats {
  pending_count: number;
  active_count: number;
  returned_count: number;
  overdue_count: number;
  total_count: number;
}

// ── GENERALES ────────────────────────────────────────────
export interface ApiError {
  detail: string;
}

export interface TopBook {
  id: string;
  title: string;
  author: string;
  cover_url: string | null;
  loan_count: number;
}
