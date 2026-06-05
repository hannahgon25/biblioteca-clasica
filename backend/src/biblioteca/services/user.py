"""
Servicio de Usuario — lógica de negocio de autenticación y usuarios.
El service orquesta: valida reglas, llama al repository, retorna schemas.
"""
from uuid import UUID
from typing import Optional

from fastapi import HTTPException, status

from biblioteca.repositories.user import UserRepository
from biblioteca.schemas.user import UserRegister, UserLogin, UserOut, TokenOut, UserUpdate
from biblioteca.middleware.auth import hash_password, verify_password, create_access_token


class UserService:
    def __init__(self, repo: UserRepository):
        self._repo = repo

    async def register(self, data: UserRegister) -> UserOut:
        """
        Registrar un nuevo usuario.
        Regla: el email no puede estar duplicado.
        """
        existing = await self._repo.find_by_email(data.email)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Ya existe una cuenta con ese correo electrónico",
            )

        hashed = hash_password(data.password)
        user = await self._repo.create(
            email=data.email,
            password_hash=hashed,
            first_name=data.first_name,
            last_name=data.last_name,
        )
        return _record_to_user_out(user)

    async def login(self, data: UserLogin) -> TokenOut:
        """
        Autenticar usuario.
        Reglas: email debe existir, contraseña debe coincidir, cuenta activa.
        """
        user = await self._repo.find_by_email(data.email)
        if not user or not verify_password(data.password, user["password_hash"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Credenciales incorrectas",
            )
        if not user["is_active"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cuenta desactivada",
            )

        token = create_access_token(user["id"], user["role"])
        return TokenOut(
            access_token=token,
            user=_record_to_user_out(user),
        )

    async def get_by_id(self, user_id: UUID) -> UserOut:
        """Obtener perfil de usuario."""
        user = await self._repo.find_by_id(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")
        return _record_to_user_out(user)

    async def update(self, user_id: UUID, data: UserUpdate) -> UserOut:
        """Actualizar nombre del usuario."""
        user = await self._repo.update(
            user_id, data.first_name, data.last_name
        )
        if not user:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")
        return _record_to_user_out(user)

    async def get_all(self) -> list[UserOut]:
        """Listar usuarios (solo admin)."""
        users = await self._repo.get_all()
        return [_record_to_user_out(u) for u in users]


# -------------------------------------------------------
# HELPERS PRIVADOS
# -------------------------------------------------------

def _record_to_user_out(record) -> UserOut:
    return UserOut(
        id=record["id"],
        email=record["email"],
        first_name=record["first_name"],
        last_name=record["last_name"],
        role=record["role"],
        is_active=record["is_active"],
        created_at=record["created_at"],
    )
