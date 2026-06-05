"""
Router de Autenticación y Usuarios.
Patrón del profesor: clase BaseRouter con _register_routes().
"""
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status

from biblioteca.services.user import UserService
from biblioteca.repositories.user import UserRepository
from biblioteca.schemas.user import UserRegister, UserLogin, UserOut, TokenOut, UserUpdate
from biblioteca.middleware.auth import get_current_user, require_admin, CurrentUser


class BaseRouter:
    """Clase base siguiendo el patrón del profesor."""
    def __init__(self, prefix: str, tags: list[str]):
        self.router = APIRouter(prefix=prefix, tags=tags)
        self._register_routes()

    def _register_routes(self):
        raise NotImplementedError


class AuthRouter(BaseRouter):
    def __init__(self, service: UserService):
        self._svc = service
        super().__init__(prefix="/auth", tags=["Autenticación"])

    def _register_routes(self):
        self.router.add_api_route(
            "/register",
            self.register,
            methods=["POST"],
            response_model=UserOut,
            status_code=201,
            summary="Registrar nuevo usuario",
        )
        self.router.add_api_route(
            "/login",
            self.login,
            methods=["POST"],
            response_model=TokenOut,
            summary="Iniciar sesión",
        )
        self.router.add_api_route(
            "/me",
            self.get_me,
            methods=["GET"],
            response_model=UserOut,
            summary="Obtener perfil propio",
        )
        self.router.add_api_route(
            "/me",
            self.update_me,
            methods=["PATCH"],
            response_model=UserOut,
            summary="Actualizar perfil propio",
        )

    async def register(self, body: UserRegister) -> UserOut:
        return await self._svc.register(body)

    async def login(self, body: UserLogin) -> TokenOut:
        return await self._svc.login(body)

    async def get_me(
        self, current_user: CurrentUser = Depends(get_current_user)
    ) -> UserOut:
        return await self._svc.get_by_id(current_user.user_id)

    async def update_me(
        self,
        body: UserUpdate,
        current_user: CurrentUser = Depends(get_current_user),
    ) -> UserOut:
        return await self._svc.update(current_user.user_id, body)


class UserRouter(BaseRouter):
    """Endpoints de gestión de usuarios — solo admin."""
    def __init__(self, service: UserService):
        self._svc = service
        super().__init__(prefix="/users", tags=["Usuarios (Admin)"])

    def _register_routes(self):
        self.router.add_api_route(
            "/",
            self.list_users,
            methods=["GET"],
            response_model=list[UserOut],
            summary="Listar todos los usuarios",
        )

    async def list_users(
        self, _admin: CurrentUser = Depends(require_admin)
    ) -> list[UserOut]:
        return await self._svc.get_all()


def create_auth_router() -> APIRouter:
    repo = UserRepository()
    service = UserService(repo)
    auth = AuthRouter(service)
    users = UserRouter(service)
    combined = APIRouter()
    combined.include_router(auth.router)
    combined.include_router(users.router)
    return combined
