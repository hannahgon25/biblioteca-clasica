"""
Biblioteca Clásica — Backend Principal
"Un enfoque en las letras que nos llevan a otros mundos"

Patrón del profesor:
  main() → inicializa capas (DB, routers) → arranca servidor
"""
import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from biblioteca.config.settings import settings
from biblioteca.config.database import init_db, close_db
from biblioteca.routers.user import create_auth_router
from biblioteca.routers.book import create_book_router
from biblioteca.routers.loan import create_loan_router


# -------------------------------------------------------
# LIFESPAN: startup / shutdown
# -------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Inicializar recursos al arrancar, limpiar al apagar."""
    await init_db()
    yield
    await close_db()


# -------------------------------------------------------
# FACTORY DE LA APLICACIÓN
# -------------------------------------------------------
def create_app() -> FastAPI:
    app = FastAPI(
        title="Biblioteca Clásica API",
        description=(
            "Sistema de gestión de préstamos de libros recreativos.\n\n"
            "*Un enfoque en las letras que nos llevan a otros mundos.*"
        ),
        version="1.0.0",
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url="/redoc",
    )

    # CORS — permite el frontend de React
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Registrar routers
    api_prefix = "/api/v1"
    app.include_router(create_auth_router(), prefix=api_prefix)
    app.include_router(create_book_router(), prefix=api_prefix)
    app.include_router(create_loan_router(), prefix=api_prefix)

    # Health check
    @app.get("/health", tags=["Sistema"])
    async def health_check():
        return {"status": "ok", "service": "Biblioteca Clásica API"}

    return app


# -------------------------------------------------------
# PUNTO DE ENTRADA — igual al patrón del profesor
# -------------------------------------------------------
app = create_app()


def main():
    uvicorn.run(
        "biblioteca.app:app",
        host=settings.host,
        port=settings.port,
        reload=settings.is_development,
        log_level="info",
    )


if __name__ == "__main__":
    main()
