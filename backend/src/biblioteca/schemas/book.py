"""
Schemas de Libro — estructura de datos para la API REST de libros.
"""
from uuid import UUID
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, field_validator


class BookCreate(BaseModel):
    """Datos para registrar un nuevo libro."""
    title: str
    author: str
    isbn: Optional[str] = None
    genre_id: UUID
    description: Optional[str] = None
    cover_url: Optional[str] = None
    published_year: Optional[int] = None
    total_copies: int = 1
    language: str = "Español"
    pages: Optional[int] = None

    @field_validator("title", "author")
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("El campo no puede estar vacío")
        return v.strip()

    @field_validator("total_copies")
    @classmethod
    def copies_positive(cls, v: int) -> int:
        if v < 1:
            raise ValueError("Debe haber al menos 1 ejemplar")
        return v


class BookUpdate(BaseModel):
    """Todos los campos son opcionales en actualización."""
    title: Optional[str] = None
    author: Optional[str] = None
    isbn: Optional[str] = None
    genre_id: Optional[UUID] = None
    description: Optional[str] = None
    cover_url: Optional[str] = None
    published_year: Optional[int] = None
    total_copies: Optional[int] = None
    language: Optional[str] = None
    pages: Optional[int] = None
    is_active: Optional[bool] = None


class GenreOut(BaseModel):
    id: UUID
    name: str
    description: Optional[str]


class BookOut(BaseModel):
    """Respuesta completa de un libro, incluye género expandido."""
    id: UUID
    title: str
    author: str
    isbn: Optional[str]
    genre_id: UUID
    genre_name: Optional[str] = None
    description: Optional[str]
    cover_url: Optional[str]
    published_year: Optional[int]
    total_copies: int
    available_copies: int
    language: str
    pages: Optional[int]
    is_active: bool
    created_at: datetime
    updated_at: datetime
    is_favorite: Optional[bool] = False

    class Config:
        from_attributes = True


class BookListOut(BaseModel):
    """Respuesta paginada del catálogo."""
    items: list[BookOut]
    total: int
    page: int
    page_size: int
    total_pages: int
