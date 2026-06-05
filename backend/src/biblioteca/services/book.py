"""
Servicio de Libro — lógica de negocio del catálogo.
"""
from uuid import UUID
from typing import Optional

from fastapi import HTTPException, status

from biblioteca.repositories.book import BookRepository
from biblioteca.repositories.genre import GenreRepository
from biblioteca.schemas.book import (
    BookCreate, BookUpdate, BookOut, BookListOut, GenreOut
)


class BookService:
    def __init__(self, repo: BookRepository, genre_repo: GenreRepository):
        self._repo = repo
        self._genre_repo = genre_repo

    async def get_catalog(
        self,
        page: int = 1,
        page_size: int = 12,
        search: Optional[str] = None,
        genre_id: Optional[UUID] = None,
        available_only: bool = False,
        user_id: Optional[UUID] = None,
    ) -> BookListOut:
        """Catálogo paginado y filtrado."""
        if page < 1:
            page = 1
        if page_size < 1 or page_size > 50:
            page_size = 12

        rows, total = await self._repo.get_all(
            page=page,
            page_size=page_size,
            search=search,
            genre_id=genre_id,
            available_only=available_only,
            user_id=user_id,
        )

        import math
        return BookListOut(
            items=[_record_to_book_out(r) for r in rows],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=math.ceil(total / page_size) if total > 0 else 0,
        )

    async def get_by_id(
        self, book_id: UUID, user_id: Optional[UUID] = None
    ) -> BookOut:
        """Detalle de un libro."""
        row = await self._repo.get_by_id(book_id, user_id)
        if not row:
            raise HTTPException(status_code=404, detail="Libro no encontrado")
        return _record_to_book_out(row)

    async def create(self, data: BookCreate) -> BookOut:
        """Registrar nuevo libro. Valida que el género exista."""
        genre = await self._genre_repo.get_by_id(data.genre_id)
        if not genre:
            raise HTTPException(status_code=404, detail="Género no encontrado")

        row = await self._repo.create(
            title=data.title,
            author=data.author,
            genre_id=data.genre_id,
            total_copies=data.total_copies,
            isbn=data.isbn,
            description=data.description,
            cover_url=data.cover_url,
            published_year=data.published_year,
            language=data.language,
            pages=data.pages,
        )
        return await self.get_by_id(row["id"])

    async def update(self, book_id: UUID, data: BookUpdate) -> BookOut:
        """Actualizar libro. Valida género si se cambia."""
        if data.genre_id:
            genre = await self._genre_repo.get_by_id(data.genre_id)
            if not genre:
                raise HTTPException(status_code=404, detail="Género no encontrado")

        row = await self._repo.update(
            book_id,
            **data.model_dump(exclude_none=True),
        )
        if not row:
            raise HTTPException(status_code=404, detail="Libro no encontrado")
        return await self.get_by_id(book_id)

    async def delete(self, book_id: UUID) -> None:
        """Eliminar (soft-delete) un libro."""
        deleted = await self._repo.delete(book_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Libro no encontrado")

    async def get_top_loaned(self, limit: int = 5) -> list[dict]:
        """Top libros más prestados para dashboard."""
        rows = await self._repo.get_top_loaned(limit)
        return [dict(r) for r in rows]


class GenreService:
    def __init__(self, repo: GenreRepository):
        self._repo = repo

    async def get_all(self) -> list[GenreOut]:
        rows = await self._repo.get_all()
        return [GenreOut(id=r["id"], name=r["name"], description=r["description"]) for r in rows]

    async def create(self, name: str, description: Optional[str] = None) -> GenreOut:
        row = await self._repo.create(name, description)
        return GenreOut(id=row["id"], name=row["name"], description=row["description"])

    async def delete(self, genre_id: UUID) -> None:
        deleted = await self._repo.delete(genre_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Género no encontrado")


# -------------------------------------------------------
# HELPER PRIVADO
# -------------------------------------------------------

def _record_to_book_out(r) -> BookOut:
    return BookOut(
        id=r["id"],
        title=r["title"],
        author=r["author"],
        isbn=r.get("isbn"),
        genre_id=r["genre_id"],
        genre_name=r.get("genre_name"),
        description=r.get("description"),
        cover_url=r.get("cover_url"),
        published_year=r.get("published_year"),
        total_copies=r["total_copies"],
        available_copies=r["available_copies"],
        language=r["language"],
        pages=r.get("pages"),
        is_active=r["is_active"],
        created_at=r["created_at"],
        updated_at=r["updated_at"],
        is_favorite=r.get("is_favorite", False),
    )
