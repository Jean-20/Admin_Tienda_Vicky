from fastapi import HTTPException, Request
from app.core.config import COOKIE
from app.core.security import token_hash
from app.db.connection import connection

def staff(request: Request):
    with connection(request) as db:
        user = db.execute('''SELECT u.id,u.nombre,u.correo,r.nombre rol FROM sesion s
            JOIN usuario u ON u.id=s.id_usuario JOIN rol r ON r.id=u.id_rol
            WHERE s.token_hash=%s AND s.expira_en>now() AND u.activo''',
            (token_hash(request.cookies.get(COOKIE, '')),)).fetchone()
    if not user:
        raise HTTPException(401, 'Inicia sesión para continuar.')
    if user['rol'] not in ('admin', 'almacenista'):
        raise HTTPException(403, 'Esta cuenta no tiene acceso de administrador.')
    return user


def admin(request: Request):
    user = staff(request)
    if user["rol"] != "admin":
        raise HTTPException(403, "Solo los administradores pueden realizar esta operación.")
    return user
