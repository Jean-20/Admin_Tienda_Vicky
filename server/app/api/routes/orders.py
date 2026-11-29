from fastapi import APIRouter, Depends, HTTPException, Request
from app.api.dependencies import admin
from app.db.connection import connection
from uuid import UUID
from app.schemas.orders import OrderState

router = APIRouter(prefix='/api', tags=['orders'])

@router.patch('/orders/{order_id}')
def order(request: Request, order_id: UUID, data: OrderState, user=Depends(admin)):
    previous = {'enviado': 'pagado', 'entregado': 'enviado'}[data.estado]
    with connection(request) as db:
        row = db.execute('''UPDATE pedido SET estado=%s WHERE id=%s AND estado=%s
            AND EXISTS(SELECT 1 FROM venta WHERE id=%s) RETURNING id''',
            (data.estado,order_id,previous,order_id)).fetchone()
        if not row:
            raise HTTPException(409, 'El pedido cambió de estado o no tiene el pago confirmado.')
    return row
