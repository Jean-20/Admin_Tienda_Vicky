from pydantic import BaseModel, Field

class Stock(BaseModel):
    stock: int = Field(ge=0, le=1000000)
    anterior: int = Field(ge=0)
    motivo: str = Field(min_length=3, max_length=300)
