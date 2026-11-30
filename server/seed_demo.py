"""Idempotent demo dataset in the shared database. Run from server directory."""
import os
import secrets
from datetime import datetime, timedelta
from pathlib import Path
from uuid import NAMESPACE_URL, uuid5
from zoneinfo import ZoneInfo

import certifi
import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from app.core import config
from app.core.security import hash_password


def uid(label):
    return uuid5(NAMESPACE_URL, 'vicky-demo-2026/' + label)


def seed(db):
    db.execute('SELECT pg_advisory_xact_lock(20261130)')
    if db.execute('SELECT 1 FROM pedido WHERE id=%s', (uid('order-0'),)).fetchone():
        return {'status': 'already_loaded'}
    catalog = db.execute('SELECT * FROM producto WHERE id NOT LIKE %s ORDER BY id LIMIT 24', ('demo-%',)).fetchall()
    if not catalog:
        raise RuntimeError('Primero carga el catálogo de la tienda.')
    customer_role = db.execute("SELECT id FROM rol WHERE nombre='cliente'").fetchone()['id']
    for i in range(60):
        db.execute('''INSERT INTO usuario(id,nombre,correo,contrasena_hash,id_rol,activo)
            VALUES (%s,%s,%s,%s,%s,false) ON CONFLICT (id) DO NOTHING''',
            (uid(f'user-{i}'), f'Cliente DEMO {i+1:02}', f'demo.vicky.{i+1}@example.invalid',
             hash_password(secrets.token_urlsafe(32)), customer_role))
    variants = []
    for i, p in enumerate(catalog):
        pid = f'demo-{p["id"]}'
        db.execute('''INSERT INTO producto(id,id_categoria,nombre,descripcion,precio,imagen_url,material,genero,activo,etiqueta)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,true,'DEMO') ON CONFLICT (id) DO NOTHING''',
            (pid,p['id_categoria'],'DEMO · '+p['nombre'],'Producto de prueba para dashboards.',p['precio'],p['imagen_url'],p['material'],p['genero']))
        originals = db.execute('''SELECT v.*,t.nombre talla,c.nombre color FROM variante_producto v
            JOIN talla t ON t.id=v.id_talla JOIN color c ON c.id=v.id_color
            WHERE id_producto=%s ORDER BY sku LIMIT 3''', (p['id'],)).fetchall()
        for j, v in enumerate(originals):
            vid = uid(f'variant-{i}-{j}')
            db.execute('''INSERT INTO variante_producto(id,id_producto,id_talla,id_color,sku,stock,stock_minimo)
                VALUES (%s,%s,%s,%s,%s,0,5) ON CONFLICT (id) DO NOTHING''',
                (vid,pid,v['id_talla'],v['id_color'],f'DEMO-{i:02}-{j}'))
            variants.append(dict(id=vid, nombre='DEMO · '+p['nombre'], precio=p['precio'], talla=v['talla'], color=v['color']))
    if not variants:
        raise RuntimeError('El catálogo no tiene variantes.')
    used = {v['id']: 0 for v in variants}
    now = datetime.now(ZoneInfo('America/Lima'))
    states = ['pagado','enviado','entregado','entregado','pendiente_pago','cancelado']
    for i in range(360):
        oid, customer = uid(f'order-{i}'), uid(f'user-{i % 60}')
        state = states[i % len(states)]
        at = now - timedelta(days=i % 120, hours=i % 8)
        lines = [variants[(i*7+j) % len(variants)] for j in range(1+i%3)]
        qty = 1+i%2
        subtotal = sum(v['precio'] * qty for v in lines)
        shipping = 0 if subtotal >= 199 else 15
        db.execute('''INSERT INTO pedido(id,id_usuario,clave_idempotencia,solicitud,entrega,subtotal,envio,estado,creado_en)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)''',
            (oid,customer,uid(f'key-{i}'),Jsonb({'demo': True, 'source': 'seed_demo'}),
             Jsonb({'name':f'Cliente DEMO {i%60+1:02}','address':'Dirección ficticia de prueba','city':['Lima','Chachapoyas','Arequipa'][i%3]}),subtotal,shipping,state,at))
        for v in lines:
            db.execute('''INSERT INTO detalle_pedido(id_pedido,id_variante,nombre_producto,talla,color,cantidad,precio_unitario)
                VALUES (%s,%s,%s,%s,%s,%s,%s)''',(oid,v['id'],v['nombre'],v['talla'],v['color'],qty,v['precio']))
            if state != 'cancelado':
                used[v['id']] += qty
                db.execute('''INSERT INTO movimiento_inventario(id_variante,id_usuario,id_pedido,cantidad,motivo,creado_en)
                    VALUES (%s,%s,%s,%s,'DEMO: salida por pedido',%s)''',(v['id'],customer,oid,-qty,at))
        payment_state = 'confirmado' if state in ('pagado','enviado','entregado') else 'fallido' if state == 'cancelado' else 'pendiente'
        db.execute('''INSERT INTO pago(id_pedido,monto,metodo,estado,proveedor,codigo_transaccion,creado_en)
            VALUES (%s,%s,'tarjeta_prueba',%s,'demo_seed',%s,%s)''',(oid,subtotal+shipping,payment_state,f'DEMO-{oid}',at))
    for i, v in enumerate(variants):
        remaining = [0,2,4,12,25,40][i%6]
        initial = remaining+used[v['id']]
        if initial:
            db.execute('''INSERT INTO movimiento_inventario(id_variante,cantidad,motivo,creado_en)
                VALUES (%s,%s,'DEMO: stock inicial',%s)''',(v['id'],initial,now-timedelta(days=121)))
        db.execute('UPDATE variante_producto SET stock=%s WHERE id=%s',(remaining,v['id']))
    return dict(customers=60,products=len(catalog),variants=len(variants),orders=360,paid_orders=240)


if __name__ == '__main__':
    with psycopg.connect(os.environ['DATABASE_URL'], sslrootcert=certifi.where(), row_factory=dict_row) as db:
        db.execute(Path('migrations/001_warehouse_role.sql').read_text(encoding='utf-8'))
    with psycopg.connect(os.environ['DATABASE_URL'], sslrootcert=certifi.where(), row_factory=dict_row) as db:
        with db.pipeline():
            result = seed(db)
    print(result)
