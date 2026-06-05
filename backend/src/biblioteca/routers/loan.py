"""
Router de Préstamos y Favoritos.
"""
from uuid import UUID
from typing import Optional

from fastapi import APIRouter, Depends, Query

from biblioteca.services.loan import LoanService, FavoriteService
from biblioteca.repositories.loan import LoanRepository, FavoriteRepository
from biblioteca.repositories.book import BookRepository
from biblioteca.schemas.loan import LoanCreate, LoanApprove, LoanReject, LoanOut
from biblioteca.middleware.auth import get_current_user, require_admin, CurrentUser
from biblioteca.routers.user import BaseRouter


class LoanRouter(BaseRouter):
    def __init__(self, service: LoanService):
        self._svc = service
        super().__init__(prefix="/loans", tags=["Préstamos"])

    def _register_routes(self):
        # Usuario: solicitar préstamo
        self.router.add_api_route(
            "/",
            self.request_loan,
            methods=["POST"],
            response_model=LoanOut,
            status_code=201,
            summary="Solicitar préstamo",
        )
        # Usuario: mis préstamos
        self.router.add_api_route(
            "/my",
            self.my_loans,
            methods=["GET"],
            response_model=list[LoanOut],
            summary="Mis préstamos",
        )
        # Usuario: devolver libro
        self.router.add_api_route(
            "/{loan_id}/return",
            self.return_book,
            methods=["POST"],
            response_model=LoanOut,
            summary="Devolver libro",
        )
        # Admin: todos los préstamos
        self.router.add_api_route(
            "/",
            self.all_loans,
            methods=["GET"],
            response_model=list[LoanOut],
            summary="Listar todos los préstamos (admin)",
        )
        # Admin: aprobar
        self.router.add_api_route(
            "/{loan_id}/approve",
            self.approve_loan,
            methods=["POST"],
            response_model=LoanOut,
            summary="Aprobar préstamo (admin)",
        )
        # Admin: rechazar
        self.router.add_api_route(
            "/{loan_id}/reject",
            self.reject_loan,
            methods=["POST"],
            response_model=LoanOut,
            summary="Rechazar préstamo (admin)",
        )
        # Stats dashboard
        self.router.add_api_route(
            "/stats/summary",
            self.stats,
            methods=["GET"],
            summary="Estadísticas de préstamos (admin)",
        )

    async def request_loan(
        self,
        body: LoanCreate,
        current_user: CurrentUser = Depends(get_current_user),
    ) -> LoanOut:
        return await self._svc.request_loan(current_user.user_id, body)

    async def my_loans(
        self, current_user: CurrentUser = Depends(get_current_user)
    ) -> list[LoanOut]:
        return await self._svc.get_my_loans(current_user.user_id)

    async def return_book(
        self,
        loan_id: UUID,
        current_user: CurrentUser = Depends(get_current_user),
    ) -> LoanOut:
        return await self._svc.return_book(
            loan_id, current_user.user_id, current_user.is_admin
        )

    async def all_loans(
        self,
        loan_status: Optional[str] = Query(None, alias="status"),
        page: int = Query(1, ge=1),
        page_size: int = Query(20, ge=1, le=100),
        _admin: CurrentUser = Depends(require_admin),
    ) -> list[LoanOut]:
        return await self._svc.get_all_loans(loan_status, page, page_size)

    async def approve_loan(
        self,
        loan_id: UUID,
        body: LoanApprove,
        current_user: CurrentUser = Depends(require_admin),
    ) -> LoanOut:
        return await self._svc.approve_loan(loan_id, body, current_user.user_id)

    async def reject_loan(
        self,
        loan_id: UUID,
        body: LoanReject,
        _admin: CurrentUser = Depends(require_admin),
    ) -> LoanOut:
        return await self._svc.reject_loan(loan_id, body)

    async def stats(
        self, _admin: CurrentUser = Depends(require_admin)
    ) -> dict:
        return await self._svc.get_stats()


class FavoriteRouter(BaseRouter):
    def __init__(self, service: FavoriteService):
        self._svc = service
        super().__init__(prefix="/favorites", tags=["Favoritos"])

    def _register_routes(self):
        self.router.add_api_route(
            "/",
            self.get_favorites,
            methods=["GET"],
            summary="Mis libros favoritos",
        )
        self.router.add_api_route(
            "/{book_id}/toggle",
            self.toggle_favorite,
            methods=["POST"],
            summary="Agregar/quitar favorito",
        )

    async def get_favorites(
        self, current_user: CurrentUser = Depends(get_current_user)
    ) -> list:
        return await self._svc.get_favorites(current_user.user_id)

    async def toggle_favorite(
        self,
        book_id: UUID,
        current_user: CurrentUser = Depends(get_current_user),
    ) -> dict:
        return await self._svc.toggle(current_user.user_id, book_id)


def create_loan_router() -> APIRouter:
    loan_repo = LoanRepository()
    fav_repo = FavoriteRepository()
    book_repo = BookRepository()

    loan_svc = LoanService(loan_repo, book_repo)
    fav_svc = FavoriteService(fav_repo, book_repo)

    loan_router = LoanRouter(loan_svc)
    fav_router = FavoriteRouter(fav_svc)

    combined = APIRouter()
    combined.include_router(loan_router.router)
    combined.include_router(fav_router.router)
    return combined
