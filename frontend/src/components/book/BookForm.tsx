/**
 * BookForm — formulario de alta y edición de libros (admin).
 * Reutilizable: recibe initialData para edición.
 */
import { useState, useEffect } from 'react';
import type { Book, BookCreatePayload } from '../../types';
import { useGenres } from '../../hooks';

interface BookFormProps {
  initialData?: Book;
  onSubmit: (data: BookCreatePayload) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const EMPTY_FORM: BookCreatePayload = {
  title: '', author: '', isbn: '', genre_id: '',
  description: '', cover_url: '', published_year: undefined,
  total_copies: 1, language: 'Español', pages: undefined,
};

export default function BookForm({ initialData, onSubmit, onCancel, isLoading }: BookFormProps) {
  const { genres } = useGenres();
  const [form, setForm] = useState<BookCreatePayload>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof BookCreatePayload, string>>>({});

  // Rellenar si es edición
  useEffect(() => {
    if (initialData) {
      setForm({
        title:          initialData.title,
        author:         initialData.author,
        isbn:           initialData.isbn ?? '',
        genre_id:       initialData.genre_id,
        description:    initialData.description ?? '',
        cover_url:      initialData.cover_url ?? '',
        published_year: initialData.published_year ?? undefined,
        total_copies:   initialData.total_copies,
        language:       initialData.language,
        pages:          initialData.pages ?? undefined,
      });
    }
  }, [initialData]);

  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!form.title.trim()) e.title = 'El título es obligatorio';
    if (!form.author.trim()) e.author = 'El autor es obligatorio';
    if (!form.genre_id) e.genre_id = 'Selecciona un género';
    if (form.total_copies < 1) e.total_copies = 'Mínimo 1 ejemplar';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: ['total_copies', 'published_year', 'pages'].includes(name)
        ? (value === '' ? undefined : Number(value))
        : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Título y Autor */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="input-label">Título *</label>
          <input name="title" value={form.title} onChange={handleChange} className="input-field" placeholder="Don Quijote de la Mancha" />
          {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
        </div>
        <div>
          <label className="input-label">Autor *</label>
          <input name="author" value={form.author} onChange={handleChange} className="input-field" placeholder="Miguel de Cervantes" />
          {errors.author && <p className="text-xs text-red-500 mt-1">{errors.author}</p>}
        </div>
      </div>

      {/* Género y ISBN */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="input-label">Género *</label>
          <select name="genre_id" value={form.genre_id} onChange={handleChange} className="input-field">
            <option value="">Seleccionar...</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
          {errors.genre_id && <p className="text-xs text-red-500 mt-1">{errors.genre_id}</p>}
        </div>
        <div>
          <label className="input-label">ISBN</label>
          <input name="isbn" value={form.isbn ?? ''} onChange={handleChange} className="input-field" placeholder="978-..." />
        </div>
      </div>

      {/* Descripción */}
      <div>
        <label className="input-label">Descripción</label>
        <textarea
          name="description"
          value={form.description ?? ''}
          onChange={handleChange}
          rows={3}
          className="input-field resize-none"
          placeholder="Resumen del libro..."
        />
      </div>

      {/* Cover URL */}
      <div>
        <label className="input-label">URL de portada</label>
        <input name="cover_url" value={form.cover_url ?? ''} onChange={handleChange} className="input-field" placeholder="https://..." />
      </div>

      {/* Año, Ejemplares, Páginas, Idioma */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <label className="input-label">Año</label>
          <input type="number" name="published_year" value={form.published_year ?? ''} onChange={handleChange} className="input-field" placeholder="1605" />
        </div>
        <div>
          <label className="input-label">Ejemplares *</label>
          <input type="number" name="total_copies" value={form.total_copies} onChange={handleChange} className="input-field" min={1} />
          {errors.total_copies && <p className="text-xs text-red-500 mt-1">{errors.total_copies}</p>}
        </div>
        <div>
          <label className="input-label">Páginas</label>
          <input type="number" name="pages" value={form.pages ?? ''} onChange={handleChange} className="input-field" placeholder="300" />
        </div>
        <div>
          <label className="input-label">Idioma</label>
          <select name="language" value={form.language} onChange={handleChange} className="input-field">
            <option>Español</option>
            <option>Inglés</option>
            <option>Francés</option>
            <option>Italiano</option>
            <option>Portugués</option>
            <option>Alemán</option>
          </select>
        </div>
      </div>

      {/* Acciones */}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-ghost">Cancelar</button>
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? 'Guardando...' : initialData ? 'Guardar cambios' : 'Registrar libro'}
        </button>
      </div>
    </form>
  );
}
