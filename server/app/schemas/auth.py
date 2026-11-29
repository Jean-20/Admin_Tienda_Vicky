from pydantic import BaseModel, Field, EmailStr

class Login(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=256)
