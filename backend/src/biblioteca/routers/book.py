"""
Router de Libros y Géneros.
CRUD completo + catálogo paginado con búsqueda y filtros.
"""
from uuid import UUID
from typing import Optional

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel

from biblioteca.services.book import BookService, GenreService
from biblioteca.repositories.book import BookRepository
from biblioteca.repositories.genre import GenreRepository
from biblioteca.schemas.book import BookCreate, BookUpdate, BookOut, BookListOut, GenreOut
from biblioteca.middleware.auth import get_current_user, require_admin, CurrentUser
from biblioteca.routers.user import BaseRouter


class BookRouter(BaseRouter):
    def __init__(self, service: BookService):
        self._svc = service
        super().__init__(prefix="/books", tags=["Libros"])

    def _register_routes(self):
        # Catálogo público (con info de favorito si hay token)
        self.router.add_api_route(
            "/",
            self.list_books,
            methods=["GET"],
            response_model=BookListOut,
            summary="Catálogo de libros (paginado, filtrable)",
        )
        # Detalle público
        self.router.add_api_route(
            "/{book_id}",
            self.get_book,
            methods=["GET"],
            response_model=BookOut,
            summary="Detalle de un libro",
        )
        # CRUD — solo admin
        self.router.add_api_route(
            "/",
            self.create_book,
            methods=["POST"],
            response_model=BookOut,
            status_code=201,
            summary="Registrar nuevo libro (admin)",
        )
        self.router.add_api_route(
            "/{book_id}",
            self.update_book,
            methods=["PATCH"],
            response_model=BookOut,
            summary="Actualizar libro (admin)",
        )
        self.router.add_api_route(
            "/{book_id}",
            self.delete_book,
            methods=["DELETE"],
            status_code=204,
            summary="Eliminar libro (admin)",
        )
        # Top prestados
        self.router.add_api_route(
            "/stats/top-loaned",
            self.top_loaned,
            methods=["GET"],
            summary="Top libros más prestados",
        )

    async def list_books(
        self,
        page: int = Query(1, ge=1),
        page_size: int = Query(12, ge=1, le=50),
        search: Optional[str] = Query(None),
        genre_id: Optional[UUID] = Query(None),
        available_only: bool = Query(False),
        # Token opcional — si viene, marca favoritos
        current_user: Optional[CurrentUser] = Depends(
            lambda creds=Depends(__import__("fastapi.security", fromlist=["HTTPBearer"]).HTTPBearer(auto_error=False)): None
        ),
    ) -> BookListOut:
        # Intentar extraer user_id del token si existe
        user_id = None
        return await self._svc.get_catalog(
            page=page,
            page_size=page_size,
            search=search,
            genre_id=genre_id,
            available_only=available_only,
            user_id=user_id,
        )

    async def get_book(self, book_id: UUID) -> BookOut:
        return await self._svc.get_by_id(book_id)

    async def create_book(
        self,
        body: BookCreate,
        _admin: CurrentUser = Depends(require_admin),
    ) -> BookOut:
        return await self._svc.create(body)

    async def update_book(
        self,
        book_id: UUID,
        body: BookUpdate,
        _admin: CurrentUser = Depends(require_admin),
    ) -> BookOut:
        return await self._svc.update(book_id, body)

    async def delete_book(
        self,
        book_id: UUID,
        _admin: CurrentUser = Depends(require_admin),
    ) -> None:
        await self._svc.delete(book_id)

    async def top_loaned(self, limit: int = Query(5, ge=1, le=20)) -> list:
        return await self._svc.get_top_loaned(limit)


class GenreRouter(BaseRouter):
    def __init__(self, service: GenreService):
        self._svc = service
        super().__init__(prefix="/genres", tags=["Géneros"])

    def _register_routes(self):
        self.router.add_api_route(
            "/",
            self.list_genres,
            methods=["GET"],
            response_model=list[GenreOut],
            summary="Listar géneros literarios",
        )
        self.router.add_api_route(
            "/",
            self.create_genre,
            methods=["POST"],
            response_model=GenreOut,
            status_code=201,
            summary="Crear género (admin)",
        )
        self.router.add_api_route(
            "/{genre_id}",
            self.delete_genre,
            methods=["DELETE"],
            status_code=204,
            summary="Eliminar género (admin)",
        )

    async def list_genres(self) -> list[GenreOut]:
        return await self._svc.get_all()

    async def create_genre(
        self,
        body: dict,
        _admin: CurrentUser = Depends(require_admin),
    ) -> GenreOut:
        return await self._svc.create(
            name=body.get("name", ""),
            description=body.get("description"),
        )

    async def delete_genre(
        self,
        genre_id: UUID,
        _admin: CurrentUser = Depends(require_admin),
    ) -> None:
        await self._svc.delete(genre_id)


def create_book_router() -> APIRouter:
    book_repo = BookRepository()
    genre_repo = GenreRepository()
    book_svc = BookService(book_repo, genre_repo)
    genre_svc = GenreService(genre_repo)

    book_router = BookRouter(book_svc)
    genre_router = GenreRouter(genre_svc)

    combined = APIRouter()
    combined.include_router(book_router.router)
    combined.include_router(genre_router.router)
    return combined
