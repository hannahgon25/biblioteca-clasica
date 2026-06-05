/**
 * Cliente HTTP centralizado con Axios.
 * Interceptores para inyectar el JWT y manejar errores globales.
 */
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1';

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
});

// ── INTERCEPTOR: inyectar token ───────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bc_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── INTERCEPTOR: manejar 401 ─────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Limpiar sesión y redirigir al login
      localStorage.removeItem('bc_token');
      localStorage.removeItem('bc_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

/** Extrae el mensaje de error de una respuesta Axios. */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.detail ?? error.message ?? 'Error desconocido';
  }
  return 'Error desconocido';
}
