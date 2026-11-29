from fastapi import APIRouter, Depends, HTTPException, Request
from app.api.dependencies import admin
from app.db.connection import connection
from app.schemas.products import Product, Visibility, Variant
import secrets

router = APIRouter(prefix='/api', tags=['products'])

@router.put('/products/{product_id}')
def update_product(request: Request, product_id: str, data: Product, user=Depends(admin)):
    with connection(request) as db:
        row = db.execute('''UPDATE producto SET nombre=%s,descripcion=%s,id_categoria=%s,precio=%s,
            imagen_url=%s,material=%s,genero=%s,ajuste=%s,etiqueta=%s,activo=%s WHERE id=%s RETURNING id''',
            (data.nombre.strip(),data.descripcion,data.id_categoria,data.precio,str(data.imagen_url),
             data.material,data.genero,data.ajuste,data.etiqueta,data.activo,product_id)).fetchone()
        if not row:
            raise HTTPException(404, 'Producto no encontrado.')
    return row

@router.post('/products', status_code=201)
def create_product(request: Request, data: Product, user=Depends(admin)):
    product_id = 'vky-' + secrets.token_hex(6)
    with connection(request) as db:
        db.execute('''INSERT INTO producto(id,nombre,descripcion,id_categoria,precio,imagen_url,
            material,genero,ajuste,etiqueta,activo) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)''',
            (product_id,data.nombre.strip(),data.descripcion,data.id_categoria,data.precio,str(data.imagen_url),
             data.material,data.genero,data.ajuste,data.etiqueta,data.activo))
    return {'id': product_id}

@router.post('/products/{product_id}/variants', status_code=201)
def create_variant(request: Request, product_id: str, data: Variant, user=Depends(admin)):
    with connection(request) as db:
        if not db.execute('SELECT id FROM producto WHERE id=%s', (product_id,)).fetchone():
            raise HTTPException(404, 'Producto no encontrado.')
        size = db.execute('''INSERT INTO talla(nombre) VALUES (%s) ON CONFLICT(nombre)
            DO UPDATE SET nombre=excluded.nombre RETURNING id''', (data.talla.strip(),)).fetchone()
        color = db.execute('''INSERT INTO color(nombre) VALUES (%s) ON CONFLICT(nombre)
            DO UPDATE SET nombre=excluded.nombre RETURNING id''', (data.color.strip(),)).fetchone()
        row = db.execute('''INSERT INTO variante_producto(id_producto,id_talla,id_color,sku,stock,stock_minimo)
            VALUES (%s,%s,%s,%s,%s,%s) RETURNING id''',
            (product_id,size['id'],color['id'],data.sku,data.stock,data.stock_minimo)).fetchone()
        if data.stock:
            db.execute('''INSERT INTO movimiento_inventario(id_variante,id_usuario,cantidad,motivo)
                VALUES (%s,%s,%s,'Stock inicial de variante')''', (row['id'],user['id'],data.stock))
    return row

@router.patch('/products/{product_id}/visibility')
def visibility(request: Request, product_id: str, data: Visibility, user=Depends(admin)):
    with connection(request) as db:
        row = db.execute('UPDATE producto SET activo=%s WHERE id=%s RETURNING id', (data.activo, product_id)).fetchone()
        if not row:
            raise HTTPException(404, 'Producto no encontrado.')
    return row
