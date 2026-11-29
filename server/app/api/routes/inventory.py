from fastapi import APIRouter, Depends, HTTPException, Request
from app.api.dependencies import admin
from app.db.connection import connection
from uuid import UUID
from app.schemas.inventory import Stock

router = APIRouter(prefix='/api', tags=['inventory'])

@router.patch('/inventory/{variant_id}')
def inventory(request: Request, variant_id: UUID, data: Stock, user=Depends(admin)):
    with connection(request) as db:
        row = db.execute('SELECT stock FROM variante_producto WHERE id=%s FOR UPDATE', (variant_id,)).fetchone()
        if not row:
            raise HTTPException(404, 'Variante no encontrada.')
        if row['stock'] != data.anterior:
            raise HTTPException(409, 'El stock cambió. Actualiza la página antes de guardar.')
        difference = data.stock - row['stock']
        if difference:
            db.execute('UPDATE variante_producto SET stock=%s WHERE id=%s', (data.stock, variant_id))
            db.execute('''INSERT INTO movimiento_inventario(id_variante,id_usuario,cantidad,motivo)
                VALUES (%s,%s,%s,%s)''', (variant_id,user['id'],difference,data.motivo))
    return {'ok': True}
