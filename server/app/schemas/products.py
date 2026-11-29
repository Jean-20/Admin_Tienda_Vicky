from pydantic import BaseModel, Field, HttpUrl
from decimal import Decimal
from typing import Literal

class Product(BaseModel):
    nombre: str = Field(min_length=1, max_length=160)
    descripcion: str = Field(max_length=5000)
    id_categoria: int = Field(gt=0)
    precio: Decimal = Field(gt=0, le=999999, decimal_places=2)
    imagen_url: HttpUrl
    material: str = Field(max_length=300)
    genero: Literal['Mujer', 'Hombre', 'Unisex']
    ajuste: Literal['Ajustada', 'Relajada', 'Oversize'] = 'Relajada'
    etiqueta: str | None = Field(default=None, max_length=60)
    activo: bool = True

class Visibility(BaseModel):
    activo: bool

class Variant(BaseModel):
    sku: str = Field(min_length=1, max_length=100, pattern=r'^\S+$')
    talla: str = Field(min_length=1, max_length=30, pattern=r'^\S.*$')
    color: str = Field(min_length=1, max_length=60, pattern=r'^\S.*$')
    stock: int = Field(ge=0, le=1000000)
    stock_minimo: int = Field(ge=0, le=1000000)
