"""
Schemas de Usuario — define la estructura de datos
para entrada (Create/Update) y salida (Out) de la API.
Patrón: Input schema → Service → Repository → Output schema
"""
from uuid import UUID
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, field_validator


# -------------------------------------------------------
# SCHEMAS DE ENTRADA
# -------------------------------------------------------

class UserRegister(BaseModel):
    """Datos para registrar un nuevo usuario."""
    email: EmailStr
    password: str
    first_name: str
    last_name: str

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("La contraseña debe tener al menos 8 caracteres")
        return v

    @field_validator("first_name", "last_name")
    @classmethod
    def names_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("El nombre no puede estar vacío")
        return v.strip()


class UserLogin(BaseModel):
    """Credenciales para autenticación."""
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    """Campos actualizables del usuario."""
    first_name: Optional[str] = None
    last_name: Optional[str] = None


# -------------------------------------------------------
# SCHEMAS DE SALIDA
# -------------------------------------------------------

class UserOut(BaseModel):
    """Datos públicos del usuario — nunca expone password_hash."""
    id: UUID
    email: str
    first_name: str
    last_name: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class TokenOut(BaseModel):
    """Respuesta al hacer login exitoso."""
    access_token: str
    token_type: str = "bearer"
    user: UserOut
