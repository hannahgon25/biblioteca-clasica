"""
Schemas de Préstamo — estructura de datos para la API de préstamos.
"""
from uuid import UUID
from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class LoanCreate(BaseModel):
    """Datos para solicitar un préstamo (usuario final)."""
    book_id: UUID


class LoanApprove(BaseModel):
    """Datos para aprobar un préstamo (administrador)."""
    due_date: datetime
    notes: Optional[str] = None


class LoanReject(BaseModel):
    """Datos para rechazar una solicitud (administrador)."""
    notes: Optional[str] = None


class LoanOut(BaseModel):
    """Respuesta completa de un préstamo, incluye info de libro y usuario."""
    id: UUID
    user_id: UUID
    book_id: UUID
    status: str
    requested_at: datetime
    approved_at: Optional[datetime]
    due_date: Optional[datetime]
    returned_at: Optional[datetime]
    notes: Optional[str]
    approved_by: Optional[UUID]
    # Datos expandidos del libro
    book_title: Optional[str] = None
    book_author: Optional[str] = None
    book_cover_url: Optional[str] = None
    # Datos expandidos del usuario
    user_name: Optional[str] = None
    user_email: Optional[str] = None

    class Config:
        from_attributes = True
