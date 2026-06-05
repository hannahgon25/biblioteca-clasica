-- ============================================================
--  BIBLIOTECA CLÁSICA — Modelo Relacional

-- Habilitar extensión para UUIDs
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -------------------------------------------------------
-- USUARIOS (clientes y bibliotecarios)
-- -------------------------------------------------------
CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name    VARCHAR(100) NOT NULL,
    last_name     VARCHAR(100) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'user'
                  CHECK (role IN ('user', 'admin')),
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------
-- GÉNEROS LITERARIOS
-- -------------------------------------------------------
CREATE TABLE genres (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name       VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------
-- LIBROS
-- -------------------------------------------------------
CREATE TABLE books (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title           VARCHAR(300) NOT NULL,
    author          VARCHAR(200) NOT NULL,
    isbn            VARCHAR(20)  UNIQUE,
    genre_id        UUID         NOT NULL REFERENCES genres(id) ON DELETE RESTRICT,
    description     TEXT,
    cover_url       TEXT,
    published_year  INTEGER,
    total_copies    INTEGER      NOT NULL DEFAULT 1 CHECK (total_copies >= 0),
    available_copies INTEGER     NOT NULL DEFAULT 1 CHECK (available_copies >= 0),
    language        VARCHAR(50)  NOT NULL DEFAULT 'Español',
    pages           INTEGER,
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT available_lte_total CHECK (available_copies <= total_copies)
);

-- -------------------------------------------------------
-- PRÉSTAMOS
-- -------------------------------------------------------
CREATE TABLE loans (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID        NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    book_id       UUID        NOT NULL REFERENCES books(id) ON DELETE RESTRICT,
    status        VARCHAR(20) NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'active', 'returned', 'overdue', 'rejected')),
    requested_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    approved_at   TIMESTAMPTZ,
    due_date      TIMESTAMPTZ,
    returned_at   TIMESTAMPTZ,
    notes         TEXT,
    approved_by   UUID        REFERENCES users(id) ON DELETE SET NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------
-- FAVORITOS
-- -------------------------------------------------------
CREATE TABLE favorites (
    user_id    UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id    UUID        NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, book_id)
);

-- -------------------------------------------------------
-- FUNCIÓN para actualizar updated_at automáticamente
-- -------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at    BEFORE UPDATE ON users    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_books_updated_at    BEFORE UPDATE ON books    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_loans_updated_at    BEFORE UPDATE ON loans    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- -------------------------------------------------------
-- ÍNDICES
-- -------------------------------------------------------
CREATE INDEX idx_books_genre_id        ON books(genre_id);
CREATE INDEX idx_books_title           ON books USING gin(to_tsvector('spanish', title));
CREATE INDEX idx_books_author          ON books(author);
CREATE INDEX idx_books_available       ON books(available_copies) WHERE available_copies > 0;
CREATE INDEX idx_loans_user_id         ON loans(user_id);
CREATE INDEX idx_loans_book_id         ON loans(book_id);
CREATE INDEX idx_loans_status          ON loans(status);
CREATE INDEX idx_favorites_user_id     ON favorites(user_id);
