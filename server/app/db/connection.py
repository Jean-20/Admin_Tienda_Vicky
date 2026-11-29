import os
from contextlib import asynccontextmanager
import certifi
from fastapi import Request
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool
from app.core import config  # Loads the server-local .env before creating the pool.

def connection(request: Request):
    return request.app.state.pool.connection()

def database_lifespan(supplied_pool=None):
    @asynccontextmanager
    async def lifespan(app):
        app.state.pool = supplied_pool if supplied_pool is not None else ConnectionPool(
            os.environ['DATABASE_URL'], min_size=0, max_size=6, timeout=15,
            kwargs={'row_factory': dict_row, 'connect_timeout': 10,
                    'prepare_threshold': None, 'sslrootcert': certifi.where()})
        try:
            yield
        finally:
            if supplied_pool is None:
                app.state.pool.close()
    return lifespan
