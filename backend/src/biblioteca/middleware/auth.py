"""
Middleware de Autenticación JWT.
Verifica tokens y provee el usuario actual a los routers.
Patrón: FastAPI Dependency Injection
"""
from uuid import UUID
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from passlib.hash import bcrypt

from biblioteca.config.settings import settings

# Esquema de seguridad para Swagger UI
_bearer = HTTPBearer(auto_error=False)


# -------------------------------------------------------
# UTILIDADES DE JWT
# -------------------------------------------------------

def create_access_token(user_id: UUID, role: str) -> str:
    """Genera un JWT firmado con el ID y rol del usuario."""
    payload = {
        "sub": str(user_id),
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=settings.jwt_expire_minutes),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def decode_token(token: str) -> dict:
    """Decodifica y valida un JWT. Lanza si es inválido o expirado."""
    try:
        return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido o expirado",
            headers={"WWW-Authenticate": "Bearer"},
        )


def hash_password(plain: str) -> str:
    """Genera hash bcrypt de una contraseña."""
    return bcrypt.hash(plain)


def verify_password(plain: str, hashed: str) -> bool:
    """Verifica si una contraseña coincide con su hash."""
    return bcrypt.verify(plain, hashed)


# -------------------------------------------------------
# DEPENDENCIAS FASTAPI
# -------------------------------------------------------

class CurrentUser:
    """Clase que representa el usuario autenticado extraído del JWT."""
    def __init__(self, user_id: UUID, role: str):
        self.user_id = user_id
        self.role = role

    @property
    def is_admin(self) -> bool:
        return self.role == "admin"


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(_bearer),
) -> CurrentUser:
    """
    Dependencia que extrae el usuario del token JWT.
    Uso: async def my_endpoint(user: CurrentUser = Depends(get_current_user))
    """
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No se proporcionó token de autenticación",
            headers={"WWW-Authenticate": "Bearer"},
        )
    payload = decode_token(credentials.credentials)
    return CurrentUser(
        user_id=UUID(payload["sub"]),
        role=payload["role"],
    )


async def require_admin(
    current_user: CurrentUser = Depends(get_current_user),
) -> CurrentUser:
    """
    Dependencia que requiere rol de administrador.
    Lanza 403 si el usuario es un cliente normal.
    """
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Se requieren permisos de administrador",
        )
    return current_user
