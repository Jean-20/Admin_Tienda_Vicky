from pydantic import BaseModel
from typing import Literal

class OrderState(BaseModel):
    estado: Literal['enviado', 'entregado']
