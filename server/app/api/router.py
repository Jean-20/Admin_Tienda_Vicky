from fastapi import APIRouter
from app.api.routes import auth, dashboard, products, inventory, orders, users

router = APIRouter()
for module in (auth, dashboard, products, inventory, orders, users):
    router.include_router(module.router)
