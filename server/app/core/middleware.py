import time
from collections import defaultdict, deque
from threading import Lock
from fastapi.responses import JSONResponse
from app.core.config import APP_ORIGIN

def register_middleware(app):
    origin = APP_ORIGIN
    attempts, lock = defaultdict(deque), Lock()
    @app.middleware('http')
    async def protect(request, call_next):
        if request.url.path.startswith('/api/'):
            if request.method not in ('GET', 'HEAD', 'OPTIONS') and request.headers.get('origin') != origin:
                return JSONResponse({'detail': 'Origen no permitido.'}, status_code=403)
            if request.url.path == '/api/login' and request.method == 'POST':
                now = time.monotonic()
                with lock:
                    for k in list(attempts):
                        while attempts[k] and attempts[k][0] < now - 900:
                            attempts[k].popleft()
                        if not attempts[k]:
                            del attempts[k]
                    key = request.client.host if request.client else 'unknown'
                    if len(attempts[key]) >= 15:
                        return JSONResponse({'detail': 'Demasiados intentos. Intenta en 15 minutos.'}, status_code=429)
                    attempts[key].append(now)
        response = await call_next(request)
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['X-Frame-Options'] = 'DENY'
        if request.url.path.startswith('/api/'):
            response.headers['Cache-Control'] = 'no-store'
        return response
