"""Compatibility entry point; prefer uvicorn app.main:app."""
from app.main import app, create_app
from app.core.config import COOKIE

__all__ = ['app', 'create_app', 'COOKIE']
