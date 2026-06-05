"""
Servicio de Préstamos — lógica de negocio.
Orquesta: validaciones de negocio + repositorios + transacciones.
"""
from uuid import UUID
from datetime import datetime
from typing import Optional

from fastapi import HTTPException, status

from biblioteca.repositories.loan import LoanRepository, FavoriteRepository
from biblioteca.repositories.book import BookRepository
from biblioteca.schemas.loan import LoanCreate, LoanApprove, LoanReject, LoanOut


class LoanService:
    def __init__(
        self,
        loan_repo: LoanRepository,
        book_repo: BookRepository,
    ):
        self._loan_repo = loan_repo
        self._book_repo = book_repo

    async def request_loan(self, user_id: UUID, data: LoanCreate) -> LoanOut:
        """
        Solicitar un préstamo.
        Reglas de negocio:
          1. El libro debe existir y estar activo
          2. El usuario no debe tener ya un préstamo activo/pendiente del mismo libro
          (La disponibilidad se descuenta al APROBAR, no al solicitar)
        """
        book = await self._book_repo.get_by_id(data.book_id)
        if not book:
            raise HTTPException(status_code=404, detail="Libro no encontrado")
        if not book["is_active"]:
            raise HTTPException(status_code=400, detail="El libro no está disponible")

        already = await self._loan_repo.has_active_loan(user_id, data.book_id)
        if already:
            raise HTTPException(
                status_code=409,
                detail="Ya tienes una solicitud activa o préstamo en curso de este libro",
            )

        loan = await self._loan_repo.create(user_id, data.book_id)
        return await self._enrich(loan)

    async def approve_loan(
        self, loan_id: UUID, data: LoanApprove, admin_id: UUID
    ) -> LoanOut:
        """
        Aprobar préstamo (admin).
        Reglas: préstamo debe estar en estado 'pending', debe haber copias disponibles.
        """
        loan = await self._loan_repo.get_by_id(loan_id)
        if not loan:
            raise HTTPException(status_code=404, detail="Préstamo no encontrado")
        if loan["status"] != "pending":
            raise HTTPException(
                status_code=400,
                detail=f"No se puede aprobar un préstamo en estado '{loan['status']}'",
            )

        try:
            updated = await self._loan_repo.approve(
                loan_id=loan_id,
                due_date=data.due_date,
                approved_by=admin_id,
                notes=data.notes,
                book_id=loan["book_id"],
            )
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

        return await self._enrich(updated)

    async def reject_loan(self, loan_id: UUID, data: LoanReject) -> LoanOut:
        """Rechazar solicitud de préstamo."""
        loan = await self._loan_repo.get_by_id(loan_id)
        if not loan:
            raise HTTPException(status_code=404, detail="Préstamo no encontrado")
        if loan["status"] != "pending":
            raise HTTPException(status_code=400, detail="Solo se pueden rechazar solicitudes pendientes")

        updated = await self._loan_repo.reject(loan_id, data.notes)
        return await self._enrich(updated)

    async def return_book(self, loan_id: UUID, user_id: UUID, is_admin: bool) -> LoanOut:
        """
        Registrar devolución.
        Reglas: el préstamo debe estar 'active'.
        Solo el dueño del préstamo o un admin puede devolver.
        """
        loan = await self._loan_repo.get_by_id(loan_id)
        if not loan:
            raise HTTPException(status_code=404, detail="Préstamo no encontrado")
        if loan["status"] != "active":
            raise HTTPException(
                status_code=400,
                detail="Solo se pueden devolver préstamos activos",
            )
        if not is_admin and loan["user_id"] != user_id:
            raise HTTPException(
                status_code=403,
                detail="No tienes permiso para devolver este préstamo",
            )

        updated = await self._loan_repo.return_book(loan_id, loan["book_id"])
        return await self._enrich(updated)

    async def get_my_loans(self, user_id: UUID) -> list[LoanOut]:
        """Historial de préstamos del usuario actual."""
        rows = await self._loan_repo.get_by_user(user_id)
        return [_record_to_loan_out(r) for r in rows]

    async def get_all_loans(
        self,
        loan_status: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> list[LoanOut]:
        """Lista todos los préstamos (admin)."""
        rows = await self._loan_repo.get_all(
            status=loan_status, page=page, page_size=page_size
        )
        return [_record_to_loan_out(r) for r in rows]

    async def get_stats(self) -> dict:
        """Estadísticas de préstamos para el dashboard."""
        row = await self._loan_repo.get_stats()
        return dict(row) if row else {}

    async def _enrich(self, loan_record) -> LoanOut:
        """Enriquecer un préstamo con datos de libro y usuario."""
        full = await self._loan_repo.get_by_id(loan_record["id"])
        return _record_to_loan_out(full)


class FavoriteService:
    def __init__(self, repo: FavoriteRepository, book_repo: BookRepository):
        self._repo = repo
        self._book_repo = book_repo

    async def toggle(self, user_id: UUID, book_id: UUID) -> dict:
        """Agregar o quitar favorito. Retorna el nuevo estado."""
        book = await self._book_repo.get_by_id(book_id)
        if not book:
            raise HTTPException(status_code=404, detail="Libro no encontrado")

        favorites = await self._repo.get_by_user(user_id)
        is_fav = any(str(f["id"]) == str(book_id) for f in favorites)

        if is_fav:
            await self._repo.remove(user_id, book_id)
            return {"is_favorite": False}
        else:
            await self._repo.add(user_id, book_id)
            return {"is_favorite": True}

    async def get_favorites(self, user_id: UUID) -> list[dict]:
        rows = await self._repo.get_by_user(user_id)
        return [dict(r) for r in rows]


# -------------------------------------------------------
# HELPER PRIVADO
# -------------------------------------------------------

def _record_to_loan_out(r) -> LoanOut:
    return LoanOut(
        id=r["id"],
        user_id=r["user_id"],
        book_id=r["book_id"],
        status=r["status"],
        requested_at=r["requested_at"],
        approved_at=r.get("approved_at"),
        due_date=r.get("due_date"),
        returned_at=r.get("returned_at"),
        notes=r.get("notes"),
        approved_by=r.get("approved_by"),
        book_title=r.get("book_title"),
        book_author=r.get("book_author"),
        book_cover_url=r.get("book_cover_url"),
        user_name=r.get("user_name"),
        user_email=r.get("user_email"),
    )
