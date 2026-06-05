"""
Repository de Préstamos y Favoritos — capa de acceso a datos.
"""
from uuid import UUID
from datetime import datetime
from typing import Optional
import asyncpg

from biblioteca.config.database import get_pool


class LoanRepository:
    """Operaciones CRUD sobre la tabla `loans`."""

    async def create(self, user_id: UUID, book_id: UUID) -> asyncpg.Record:
        """Crear una solicitud de préstamo con estado 'pending'."""
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetchrow(
                """
                INSERT INTO loans (user_id, book_id, status)
                VALUES ($1, $2, 'pending')
                RETURNING *
                """,
                user_id, book_id,
            )

    async def approve(
        self,
        loan_id: UUID,
        due_date: datetime,
        approved_by: UUID,
        notes: Optional[str],
        book_id: UUID,
    ) -> Optional[asyncpg.Record]:
        """
        Aprobar préstamo: cambia estado a 'active' y decrementa copias.
        Ejecuta en una sola transacción atómica.
        """
        pool = get_pool()
        async with pool.acquire() as conn:
            async with conn.transaction():
                # Decrementar copias disponibles
                result = await conn.execute(
                    """
                    UPDATE books
                    SET available_copies = available_copies - 1
                    WHERE id = $1 AND available_copies > 0
                    """,
                    book_id,
                )
                if result != "UPDATE 1":
                    raise ValueError("No hay copias disponibles")

                # Actualizar préstamo
                return await conn.fetchrow(
                    """
                    UPDATE loans
                    SET status = 'active',
                        approved_at = NOW(),
                        due_date = $2,
                        approved_by = $3,
                        notes = $4
                    WHERE id = $1
                    RETURNING *
                    """,
                    loan_id, due_date, approved_by, notes,
                )

    async def reject(
        self, loan_id: UUID, notes: Optional[str]
    ) -> Optional[asyncpg.Record]:
        """Rechazar solicitud de préstamo."""
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetchrow(
                """
                UPDATE loans
                SET status = 'rejected', notes = $2
                WHERE id = $1 AND status = 'pending'
                RETURNING *
                """,
                loan_id, notes,
            )

    async def return_book(
        self, loan_id: UUID, book_id: UUID
    ) -> Optional[asyncpg.Record]:
        """
        Registrar devolución: estado 'returned' + incrementa copias.
        Transacción atómica.
        """
        pool = get_pool()
        async with pool.acquire() as conn:
            async with conn.transaction():
                # Incrementar copias
                await conn.execute(
                    "UPDATE books SET available_copies = available_copies + 1 WHERE id = $1",
                    book_id,
                )
                # Actualizar préstamo
                return await conn.fetchrow(
                    """
                    UPDATE loans
                    SET status = 'returned', returned_at = NOW()
                    WHERE id = $1 AND status = 'active'
                    RETURNING *
                    """,
                    loan_id,
                )

    async def get_by_id(self, loan_id: UUID) -> Optional[asyncpg.Record]:
        """Obtener préstamo por ID con datos de libro y usuario."""
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetchrow(
                """
                SELECT l.*,
                       b.title AS book_title, b.author AS book_author,
                       b.cover_url AS book_cover_url,
                       u.first_name || ' ' || u.last_name AS user_name,
                       u.email AS user_email
                FROM loans l
                JOIN books b ON b.id = l.book_id
                JOIN users u ON u.id = l.user_id
                WHERE l.id = $1
                """,
                loan_id,
            )

    async def get_by_user(self, user_id: UUID) -> list[asyncpg.Record]:
        """Historial de préstamos de un usuario."""
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetch(
                """
                SELECT l.*,
                       b.title AS book_title, b.author AS book_author,
                       b.cover_url AS book_cover_url,
                       u.first_name || ' ' || u.last_name AS user_name,
                       u.email AS user_email
                FROM loans l
                JOIN books b ON b.id = l.book_id
                JOIN users u ON u.id = l.user_id
                WHERE l.user_id = $1
                ORDER BY l.requested_at DESC
                """,
                user_id,
            )

    async def get_all(
        self,
        status: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> list[asyncpg.Record]:
        """Lista todos los préstamos (admin). Filtro por estado opcional."""
        pool = get_pool()
        offset = (page - 1) * page_size
        params: list = []
        where = ""
        if status:
            where = "WHERE l.status = $1"
            params.append(status)
        params.extend([page_size, offset])
        limit_idx = len(params) - 1
        offset_idx = len(params)

        async with pool.acquire() as conn:
            return await conn.fetch(
                f"""
                SELECT l.*,
                       b.title AS book_title, b.author AS book_author,
                       b.cover_url AS book_cover_url,
                       u.first_name || ' ' || u.last_name AS user_name,
                       u.email AS user_email
                FROM loans l
                JOIN books b ON b.id = l.book_id
                JOIN users u ON u.id = l.user_id
                {where}
                ORDER BY l.requested_at DESC
                LIMIT ${limit_idx} OFFSET ${offset_idx}
                """,
                *params,
            )

    async def has_active_loan(self, user_id: UUID, book_id: UUID) -> bool:
        """Verifica si el usuario ya tiene un préstamo activo/pendiente del libro."""
        pool = get_pool()
        async with pool.acquire() as conn:
            row = await conn.fetchrow(
                """
                SELECT id FROM loans
                WHERE user_id = $1 AND book_id = $2
                  AND status IN ('pending', 'active')
                LIMIT 1
                """,
                user_id, book_id,
            )
        return row is not None

    async def get_stats(self) -> asyncpg.Record:
        """Estadísticas globales para el dashboard."""
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetchrow(
                """
                SELECT
                    COUNT(*) FILTER (WHERE status = 'pending')  AS pending_count,
                    COUNT(*) FILTER (WHERE status = 'active')   AS active_count,
                    COUNT(*) FILTER (WHERE status = 'returned') AS returned_count,
                    COUNT(*) FILTER (WHERE status = 'overdue')  AS overdue_count,
                    COUNT(*) AS total_count
                FROM loans
                """
            )


class FavoriteRepository:
    """Operaciones sobre la tabla `favorites`."""

    async def add(self, user_id: UUID, book_id: UUID) -> None:
        pool = get_pool()
        async with pool.acquire() as conn:
            await conn.execute(
                "INSERT INTO favorites (user_id, book_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
                user_id, book_id,
            )

    async def remove(self, user_id: UUID, book_id: UUID) -> None:
        pool = get_pool()
        async with pool.acquire() as conn:
            await conn.execute(
                "DELETE FROM favorites WHERE user_id = $1 AND book_id = $2",
                user_id, book_id,
            )

    async def get_by_user(self, user_id: UUID) -> list[asyncpg.Record]:
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetch(
                """
                SELECT b.*, g.name AS genre_name, TRUE AS is_favorite
                FROM favorites fav
                JOIN books b ON b.id = fav.book_id
                JOIN genres g ON g.id = b.genre_id
                WHERE fav.user_id = $1 AND b.is_active = TRUE
                ORDER BY fav.created_at DESC
                """,
                user_id,
            )
