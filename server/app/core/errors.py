import logging
from fastapi.responses import JSONResponse
from psycopg import OperationalError, errors
from psycopg_pool import PoolTimeout

def register_error_handlers(app):
    @app.exception_handler(OperationalError)
    @app.exception_handler(PoolTimeout)
    async def unavailable(request, exc):
        logging.warning('Database connection failed: %s', type(exc).__name__)
        return JSONResponse({'detail': 'No se pudo conectar a Neon. Intenta nuevamente.'}, status_code=503)

    @app.exception_handler(errors.IntegrityError)
    async def invalid(request, exc):
        return JSONResponse({'detail': 'Los datos entran en conflicto con un registro existente.'}, status_code=409)
