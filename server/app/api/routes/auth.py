from fastapi import APIRouter, Depends, HTTPException, Request, Response
from app.api.dependencies import staff
from app.db.connection import connection
import secrets
from app.schemas.auth import Login
from app.core.config import COOKIE, SECURE_COOKIES
from app.core.security import verify_password, token_hash

router = APIRouter(prefix='/api', tags=['auth'])

@router.post('/login')
def login(request: Request, data: Login, response: Response):
    with connection(request) as db:
        user = db.execute('''SELECT u.*,r.nombre rol FROM usuario u JOIN rol r ON r.id=u.id_rol
            WHERE u.correo=%s AND u.activo''', (str(data.email).lower(),)).fetchone()
        stored = user['contrasena_hash'] if user else '0'*32 + ':' + '0'*128
        if not verify_password(data.password, stored) or not user:
            raise HTTPException(401, 'Correo o contraseña incorrectos.')
        if user['rol'] not in ('admin', 'almacenista'):
            raise HTTPException(403, 'Esta cuenta no tiene acceso de administrador.')
        token = secrets.token_hex(32)
        db.execute("INSERT INTO sesion VALUES (%s,%s,now()+interval '8 hours')", (token_hash(token), user['id']))
    response.set_cookie(COOKIE, token, max_age=28800, httponly=True, secure=SECURE_COOKIES, samesite='strict', path='/api')
    return {key: user[key] for key in ('id', 'nombre', 'correo', 'rol')}

@router.post('/logout')
def logout(request: Request, response: Response):
    with connection(request) as db:
        db.execute('DELETE FROM sesion WHERE token_hash=%s', (token_hash(request.cookies.get(COOKIE, '')),))
    response.delete_cookie(COOKIE, path='/api')
    return {'ok': True}

@router.get('/me')
def me(user=Depends(staff)):
    return user
