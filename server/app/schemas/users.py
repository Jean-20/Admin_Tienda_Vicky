from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Literal

Role = Literal['cliente', 'admin', 'almacenista']

class Access(BaseModel):
    activo: bool
    rol: Role

class CreateUser(BaseModel):
    nombre: str = Field(min_length=2, max_length=150)
    correo: EmailStr
    password: str = Field(min_length=8, max_length=128)
    rol: Role = 'cliente'
    activo: bool = True

    @field_validator('nombre')
    @classmethod
    def clean_name(cls, value):
        value = value.strip()
        if len(value) < 2:
            raise ValueError('Escribe un nombre válido.')
        return value
