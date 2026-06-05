/**
 * Componentes UI reutilizables.
 * Todos tipados con TypeScript, accesibles y usando la paleta Biblioteca Clásica.
 */
import React from 'react';
import { Loader2 } from 'lucide-react';
import type { LoanStatus } from '../../types';

// ── SPINNER ───────────────────────────────────────────────
export function Spinner({ size = 20, className = '' }: { size?: number; className?: string }) {
  return <Loader2 size={size} className={`animate-spin text-brown/40 ${className}`} />;
}

// ── BADGE DE ESTADO ───────────────────────────────────────
const STATUS_LABELS: Record<LoanStatus, string> = {
  pending:  'Pendiente',
  active:   'Activo',
  returned: 'Devuelto',
  overdue:  'Vencido',
  rejected: 'Rechazado',
};

export function LoanStatusBadge({ status }: { status: LoanStatus }) {
  const cls = `badge-${status}`;
  return <span className={cls}>{STATUS_LABELS[status]}</span>;
}

// ── BADGE DE DISPONIBILIDAD ───────────────────────────────
export function AvailabilityBadge({ available, total }: { available: number; total: number }) {
  if (available === 0)
    return <span className="badge-rejected">Sin copias</span>;
  if (available <= 1)
    return <span className="badge-pending">Última copia</span>;
  return <span className="badge-active">{available} disponibles</span>;
}

// ── SKELETON LOADER ───────────────────────────────────────
export function SkeletonCard() {
  return (
    <div className="card p-4 space-y-3">
      <div className="skeleton h-48 w-full rounded-xl" />
      <div className="skeleton h-5 w-3/4" />
      <div className="skeleton h-4 w-1/2" />
      <div className="skeleton h-4 w-1/3" />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <tr>
      {[1, 2, 3, 4, 5].map((i) => (
        <td key={i} className="px-4 py-3">
          <div className="skeleton h-4 w-full" />
        </td>
      ))}
    </tr>
  );
}

// ── EMPTY STATE ───────────────────────────────────────────
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-brown/30 mb-4">{icon}</div>
      <h3 className="font-serif text-xl text-brown mb-2">{title}</h3>
      {description && <p className="text-sm text-brown/60 max-w-xs mb-6">{description}</p>}
      {action}
    </div>
  );
}

// ── MODAL ─────────────────────────────────────────────────
export function Modal({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-brown/50 backdrop-blur-sm" />

      {/* Panel */}
      <div
        className="relative w-full max-w-lg bg-cream rounded-2xl shadow-modal p-6 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-xl text-brown">{title}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-brown/8 text-brown/60 hover:text-brown transition-colors"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── STAT CARD (dashboard) ─────────────────────────────────
export function StatCard({
  label,
  value,
  icon,
  color = 'brown',
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color?: 'brown' | 'mustard' | 'serenity' | 'green' | 'red';
}) {
  const colorMap = {
    brown:    'bg-brown/8 text-brown',
    mustard:  'bg-mustard/15 text-mustard-600',
    serenity: 'bg-serenity/10 text-serenity',
    green:    'bg-green-50 text-green-700',
    red:      'bg-red-50 text-red-600',
  };

  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${colorMap[color]}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-brown">{value}</p>
        <p className="text-sm text-brown/60">{label}</p>
      </div>
    </div>
  );
}

// ── PAGINATION ────────────────────────────────────────────
export function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
    if (totalPages <= 7) return i + 1;
    if (page <= 4) return i + 1;
    if (page >= totalPages - 3) return totalPages - 6 + i;
    return page - 3 + i;
  });

  return (
    <div className="flex items-center justify-center gap-1.5 mt-8">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="btn-ghost px-3 py-1.5 text-sm disabled:opacity-40"
      >
        ← Anterior
      </button>

      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
            p === page
              ? 'bg-brown text-cream'
              : 'hover:bg-brown/8 text-brown'
          }`}
        >
          {p}
        </button>
      ))}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className="btn-ghost px-3 py-1.5 text-sm disabled:opacity-40"
      >
        Siguiente →
      </button>
    </div>
  );
}
