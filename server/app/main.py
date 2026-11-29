"""FastAPI application assembly. Run: uvicorn app.main:app --port 8001."""
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from app.core.config import SERVER_ROOT
from app.core.middleware import register_middleware
from app.core.errors import register_error_handlers
from app.db.connection import database_lifespan
from app.api.router import router

def create_app(supplied_pool=None):
    app = FastAPI(title='Vicky · Administración', lifespan=database_lifespan(supplied_pool))
    register_middleware(app)
    register_error_handlers(app)
    app.include_router(router)
    build = SERVER_ROOT.parent / 'client' / 'dist'
    if build.exists():
        app.mount('/', StaticFiles(directory=build, html=True), name='frontend')
    return app

app = create_app()
