from fastapi import APIRouter, Depends, Request
from app.api.dependencies import staff
from app.db.connection import connection
from app.db.queries import PRODUCT_SQL
from app.core.config import STOREFRONT_URL

router = APIRouter(prefix='/api', tags=['dashboard'])

@router.get('/health')
def health(request: Request):
    with connection(request) as db:
        db.execute('SELECT 1')
    return {'ok': True, 'backend': 'Python', 'database': 'Neon'}

@router.get('/data')
def data(request: Request, user=Depends(staff)):
    with connection(request) as db:
        products = db.execute(PRODUCT_SQL).fetchall()
        if user['rol'] == 'almacenista':
            fields = ('id', 'nombre', 'categoria', 'id_categoria', 'imagen_url', 'activo', 'stock', 'variantes')
            return dict(products=[{k: p[k] for k in fields} for p in products],
                categories=db.execute('SELECT * FROM categoria ORDER BY nombre').fetchall(),
                orders=[], users=[], sales=[], ranking=[], storefront=STOREFRONT_URL)
        orders = db.execute('''SELECT p.*,u.nombre cliente,u.correo,
            coalesce((SELECT jsonb_agg(jsonb_build_object('id',pa.id,'metodo',pa.metodo,
            'estado',pa.estado,'monto',pa.monto,'proveedor',pa.proveedor))
            FROM pago pa WHERE pa.id_pedido=p.id),'[]') pagos,
            coalesce((SELECT jsonb_agg(jsonb_build_object('nombre',d.nombre_producto,'talla',d.talla,
            'color',d.color,'cantidad',d.cantidad,'precio',d.precio_unitario))
            FROM detalle_pedido d WHERE d.id_pedido=p.id),'[]') items
            FROM pedido p JOIN usuario u ON u.id=p.id_usuario ORDER BY p.creado_en DESC''').fetchall()
        users = db.execute('''SELECT u.id,u.nombre,u.correo,u.activo,u.creado_en,r.nombre rol
            FROM usuario u JOIN rol r ON r.id=u.id_rol ORDER BY u.creado_en DESC''').fetchall()
        sales = db.execute('''SELECT (creado_en AT TIME ZONE 'America/Lima')::date fecha,
            sum(total) total,count(*) pedidos FROM venta GROUP BY 1 ORDER BY 1''').fetchall()
        ranking = db.execute('''SELECT v.id_producto id,sum(d.cantidad) unidades,sum(d.subtotal) ingresos
            FROM detalle_pedido d JOIN venta p ON p.id=d.id_pedido
            JOIN variante_producto v ON v.id=d.id_variante GROUP BY 1 ORDER BY 2 DESC''').fetchall()
        categories = db.execute('SELECT * FROM categoria ORDER BY nombre').fetchall()
    return dict(products=products, orders=orders, users=users, sales=sales, ranking=ranking,
        categories=categories, storefront=STOREFRONT_URL)
