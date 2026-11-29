from pydantic import BaseModel
from typing import Literal

class Access(BaseModel):
    activo: bool
    rol: Literal['cliente', 'admin']
