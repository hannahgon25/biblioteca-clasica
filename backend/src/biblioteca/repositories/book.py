"""
Repository de Libro — capa de acceso a datos.
SQL puro con asyncpg. Sin lógica de negocio.
"""
from uuid import UUID
from typing import Optional
import asyncpg

from biblioteca.config.database import get_pool


class BookRepository:
    """Operaciones CRUD sobre la tabla `books`."""

    async def get_all(
        self,
        page: int = 1,
        page_size: int = 12,
        search: Optional[str] = None,
        genre_id: Optional[UUID] = None,
        available_only: bool = False,
        user_id: Optional[UUID] = None,
    ) -> tuple[list[asyncpg.Record], int]:
        """
        Catálogo paginado con filtros.
        Retorna (lista de libros, total de registros).
        """
        pool = get_pool()
        offset = (page - 1) * page_size

        # Construir condiciones dinámicamente
        conditions = ["b.is_active = TRUE"]
        params: list = []
        idx = 1

        if search:
            conditions.append(
                f"(b.title ILIKE ${idx} OR b.author ILIKE ${idx})"
            )
            params.append(f"%{search}%")
            idx += 1

        if genre_id:
            conditions.append(f"b.genre_id = ${idx}")
            params.append(genre_id)
            idx += 1

        if available_only:
            conditions.append("b.available_copies > 0")

        where_clause = "WHERE " + " AND ".join(conditions)

        # Favoritos: join condicional si hay usuario
        fav_join = ""
        fav_select = "FALSE AS is_favorite"
        if user_id:
            fav_join = f"LEFT JOIN favorites f ON f.book_id = b.id AND f.user_id = ${idx}"
            fav_select = "COALESCE(f.book_id IS NOT NULL, FALSE) AS is_favorite"
            params.append(user_id)
            idx += 1

        query = f"""
            SELECT
                b.*,
                g.name AS genre_name,
                {fav_select}
            FROM books b
            JOIN genres g ON g.id = b.genre_id
            {fav_join}
            {where_clause}
            ORDER BY b.title ASC
            LIMIT ${idx} OFFSET ${idx + 1}
        """
        params.extend([page_size, offset])

        count_query = f"""
            SELECT COUNT(*) FROM books b {where_clause}
        """

        async with pool.acquire() as conn:
            rows = await conn.fetch(query, *params)
            # Para el count, los params son sin limit/offset y sin user_id
            count_params = params[: idx - (2 if user_id else 1)]
            total = await conn.fetchval(count_query, *count_params)

        return rows, total or 0

    async def get_by_id(
        self, book_id: UUID, user_id: Optional[UUID] = None
    ) -> Optional[asyncpg.Record]:
        """Obtener un libro por ID con género expandido."""
        pool = get_pool()
        fav_join = ""
        fav_select = "FALSE AS is_favorite"
        params: list = [book_id]

        if user_id:
            fav_join = "LEFT JOIN favorites f ON f.book_id = b.id AND f.user_id = $2"
            fav_select = "COALESCE(f.book_id IS NOT NULL, FALSE) AS is_favorite"
            params.append(user_id)

        async with pool.acquire() as conn:
            return await conn.fetchrow(
                f"""
                SELECT b.*, g.name AS genre_name, {fav_select}
                FROM books b
                JOIN genres g ON g.id = b.genre_id
                {fav_join}
                WHERE b.id = $1
                """,
                *params,
            )

    async def create(
        self,
        title: str,
        author: str,
        genre_id: UUID,
        total_copies: int,
        isbn: Optional[str] = None,
        description: Optional[str] = None,
        cover_url: Optional[str] = None,
        published_year: Optional[int] = None,
        language: str = "Español",
        pages: Optional[int] = None,
    ) -> asyncpg.Record:
        """Insertar un nuevo libro."""
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetchrow(
                """
                INSERT INTO books
                    (title, author, isbn, genre_id, description, cover_url,
                     published_year, total_copies, available_copies, language, pages)
                VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$8,$9,$10)
                RETURNING *
                """,
                title, author, isbn, genre_id, description, cover_url,
                published_year, total_copies, language, pages,
            )

    async def update(self, book_id: UUID, **fields) -> Optional[asyncpg.Record]:
        """Actualización dinámica: solo actualiza los campos provistos."""
        pool = get_pool()
        # Filtrar campos None
        updates = {k: v for k, v in fields.items() if v is not None}
        if not updates:
            return await self.get_by_id(book_id)

        set_clause = ", ".join(
            f"{col} = ${i + 2}" for i, col in enumerate(updates.keys())
        )
        values = list(updates.values())

        async with pool.acquire() as conn:
            return await conn.fetchrow(
                f"UPDATE books SET {set_clause} WHERE id = $1 RETURNING *",
                book_id, *values,
            )

    async def delete(self, book_id: UUID) -> bool:
        """Soft-delete: marca el libro como inactivo."""
        pool = get_pool()
        async with pool.acquire() as conn:
            result = await conn.execute(
                "UPDATE books SET is_active = FALSE WHERE id = $1", book_id
            )
        return result == "UPDATE 1"

    async def decrement_available(self, book_id: UUID, conn: asyncpg.Connection) -> bool:
        """Decrementa copias disponibles (dentro de una transacción)."""
        result = await conn.execute(
            """
            UPDATE books
            SET available_copies = available_copies - 1
            WHERE id = $1 AND available_copies > 0
            """,
            book_id,
        )
        return result == "UPDATE 1"

    async def increment_available(self, book_id: UUID, conn: asyncpg.Connection) -> None:
        """Incrementa copias disponibles al devolver (dentro de transacción)."""
        await conn.execute(
            "UPDATE books SET available_copies = available_copies + 1 WHERE id = $1",
            book_id,
        )

    async def get_top_loaned(self, limit: int = 5) -> list[asyncpg.Record]:
        """Top libros más prestados — para el dashboard."""
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetch(
                """
                SELECT b.id, b.title, b.author, b.cover_url,
                       COUNT(l.id) AS loan_count
                FROM books b
                LEFT JOIN loans l ON l.book_id = b.id
                GROUP BY b.id, b.title, b.author, b.cover_url
                ORDER BY loan_count DESC
                LIMIT $1
                """,
                limit,
            )
