"""
Repository de Géneros — capa de acceso a datos.
"""
from uuid import UUID
from typing import Optional
import asyncpg

from biblioteca.config.database import get_pool


class GenreRepository:
    """Operaciones CRUD sobre la tabla `genres`."""

    async def get_all(self) -> list[asyncpg.Record]:
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetch("SELECT * FROM genres ORDER BY name ASC")

    async def get_by_id(self, genre_id: UUID) -> Optional[asyncpg.Record]:
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetchrow(
                "SELECT * FROM genres WHERE id = $1", genre_id
            )

    async def create(self, name: str, description: Optional[str]) -> asyncpg.Record:
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetchrow(
                "INSERT INTO genres (name, description) VALUES ($1, $2) RETURNING *",
                name, description,
            )

    async def delete(self, genre_id: UUID) -> bool:
        pool = get_pool()
        async with pool.acquire() as conn:
            result = await conn.execute(
                "DELETE FROM genres WHERE id = $1", genre_id
            )
        return result == "DELETE 1"
