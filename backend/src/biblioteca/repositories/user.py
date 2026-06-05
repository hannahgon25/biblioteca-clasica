"""
Repository de Usuario — capa de acceso a datos.
Solo SQL puro, sin lógica de negocio.
Patrón del profesor: Router → Service → Repository → DB
"""
from uuid import UUID
from typing import Optional
import asyncpg

from biblioteca.config.database import get_pool


class UserRepository:
    """Operaciones CRUD sobre la tabla `users`."""

    async def find_by_email(self, email: str) -> Optional[asyncpg.Record]:
        """Buscar usuario por email. Retorna Record o None."""
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetchrow(
                "SELECT * FROM users WHERE email = $1 AND is_active = TRUE",
                email,
            )

    async def find_by_id(self, user_id: UUID) -> Optional[asyncpg.Record]:
        """Buscar usuario por ID."""
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetchrow(
                "SELECT * FROM users WHERE id = $1",
                user_id,
            )

    async def create(
        self,
        email: str,
        password_hash: str,
        first_name: str,
        last_name: str,
        role: str = "user",
    ) -> asyncpg.Record:
        """Insertar un nuevo usuario y retornarlo."""
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetchrow(
                """
                INSERT INTO users (email, password_hash, first_name, last_name, role)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING *
                """,
                email, password_hash, first_name, last_name, role,
            )

    async def update(
        self,
        user_id: UUID,
        first_name: Optional[str],
        last_name: Optional[str],
    ) -> Optional[asyncpg.Record]:
        """Actualizar nombre del usuario. Solo actualiza campos no-None."""
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetchrow(
                """
                UPDATE users
                SET first_name = COALESCE($2, first_name),
                    last_name  = COALESCE($3, last_name)
                WHERE id = $1
                RETURNING *
                """,
                user_id, first_name, last_name,
            )

    async def get_all(self) -> list[asyncpg.Record]:
        """Listar todos los usuarios (solo admin)."""
        pool = get_pool()
        async with pool.acquire() as conn:
            return await conn.fetch(
                "SELECT * FROM users ORDER BY created_at DESC"
            )
