from fastapi import APIRouter, Depends, HTTPException, Request
from app.api.dependencies import admin
from app.db.connection import connection
from uuid import UUID
from app.schemas.users import Access, CreateUser
from app.core.security import hash_password

router = APIRouter(prefix='/api', tags=['users'])

@router.patch('/users/{user_id}')
def access(request: Request, user_id: UUID, data: Access, user=Depends(admin)):
    if user_id == user['id']:
        raise HTTPException(409, 'No puedes cambiar tu propio acceso.')
    with connection(request) as db:
        row = db.execute('''UPDATE usuario SET activo=%s,id_rol=(SELECT id FROM rol WHERE nombre=%s)
            WHERE id=%s RETURNING id''', (data.activo,data.rol,user_id)).fetchone()
        if not row:
            raise HTTPException(404, 'Usuario no encontrado.')
        db.execute('DELETE FROM sesion WHERE id_usuario=%s', (user_id,))
    return row


@router.post('/users', status_code=201)
def create_user(request: Request, data: CreateUser, user=Depends(admin)):
    with connection(request) as db:
        role = db.execute('SELECT id FROM rol WHERE nombre=%s', (data.rol,)).fetchone()
        if not role:
            raise HTTPException(409, 'Aplica la migración de roles antes de crear esta cuenta.')
        row = db.execute("""INSERT INTO usuario(nombre,correo,contrasena_hash,id_rol,activo)
            VALUES (%s,%s,%s,%s,%s) RETURNING id,nombre,correo,activo,creado_en""",
            (data.nombre,str(data.correo).lower(),hash_password(data.password),role['id'],data.activo)).fetchone()
    return {**row, 'rol': data.rol}
