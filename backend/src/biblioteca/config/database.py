"""
Pool de conexiones a PostgreSQL usando asyncpg.
Se inicializa al arrancar la app y se cierra al apagar.
"""
import asyncpg
from typing import Optional
from biblioteca.config.settings import settings

# Pool global — se asigna en startup
_pool: Optional[asyncpg.Pool] = None


async def init_db() -> None:
    """Inicializar el pool de conexiones. Llamar al arranque de la app."""
    global _pool
    _pool = await asyncpg.create_pool(
        dsn=settings.database_url,
        min_size=2,
        max_size=10,
        command_timeout=30,
    )
    print("✅ Conexión a PostgreSQL establecida")


async def close_db() -> None:
    """Cerrar el pool. Llamar al apagar la app."""
    global _pool
    if _pool:
        await _pool.close()
        print("🔒 Conexión a PostgreSQL cerrada")


def get_pool() -> asyncpg.Pool:
    """Obtener el pool activo. Lanza si no está inicializado."""
    if _pool is None:
        raise RuntimeError("El pool de base de datos no está inicializado")
    return _pool
