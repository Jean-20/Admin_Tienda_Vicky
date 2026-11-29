from fastapi import APIRouter, Depends, HTTPException, Request
from app.api.dependencies import admin
from app.db.connection import connection
from uuid import UUID
from app.schemas.users import Access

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
