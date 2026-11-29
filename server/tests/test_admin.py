"""Integration tests against the shared schema; every change is rolled back.

Run from server: python -m pytest -q
No product, user, payment or inventory fixture is committed.
"""
import os
import secrets
from contextlib import contextmanager
from uuid import uuid4

import certifi
import psycopg
import pytest
from fastapi.testclient import TestClient
from psycopg.rows import dict_row
from app.core.security import hash_password
from app.main import create_app
from app.core.config import COOKIE

ORIGIN = {'origin': os.getenv('APP_ORIGIN', 'http://localhost:5174')}

class TransactionPool:
    def __init__(self, db):
        self.db = db

    @contextmanager
    def connection(self):
        yield self.db

@pytest.fixture
def context():
    db = psycopg.connect(os.environ['DATABASE_URL'], row_factory=dict_row,
        sslrootcert=certifi.where(), prepare_threshold=None)
    suffix = secrets.token_hex(6)
    admin_id, client_id = uuid4(), uuid4()
    password = secrets.token_urlsafe(16)
    for uid, role in [(admin_id, 'admin'), (client_id, 'cliente')]:
        db.execute('''INSERT INTO usuario(id,nombre,correo,contrasena_hash,id_rol)
            SELECT %s,%s,%s,%s,id FROM rol WHERE nombre=%s''',
            (uid,'Prueba temporal',f'{role}-{suffix}@example.com',hash_password(password),role))
    with TestClient(create_app(TransactionPool(db))) as client:
        try:
            yield client, db, suffix, password, admin_id, client_id
        finally:
            db.rollback()
            db.close()

def sign_in(context, role='admin'):
    client, _, suffix, password, *_ = context
    return client.post('/api/login', headers=ORIGIN,
        json={'email': f'{role}-{suffix}@example.com', 'password': password})

def test_access_and_origin(context):
    client = context[0]
    assert client.get('/api/data').status_code == 401
    assert client.patch('/api/products/x/visibility', headers=ORIGIN, json={'activo': False}).status_code == 401
    assert client.post('/api/login', json={'email': 'nobody@example.com', 'password': 'x'}).status_code == 403
    assert sign_in(context, 'cliente').status_code == 403
    assert sign_in(context).status_code == 200
    assert client.get('/api/me').json()['rol'] == 'admin'
    assert 'httponly' in client.cookies.jar._cookies['testserver.local']['/api'][COOKIE]._rest.keys().__str__().lower()
    result = client.get('/api/data')
    assert result.status_code == 200, result.text
    payload = result.json()
    assert {'products','orders','users','sales','ranking','categories'} <= payload.keys()
    assert all('contrasena_hash' not in user for user in payload['users'])
    assert client.post('/api/logout', headers=ORIGIN).status_code == 200
    assert client.get('/api/data').status_code == 401

def test_product_variant_stock_and_access(context):
    client, db, suffix, _, admin_id, client_id = context
    assert sign_in(context).status_code == 200
    category = db.execute('SELECT id FROM categoria LIMIT 1').fetchone()['id']
    product = dict(nombre='Prueba reversible', descripcion='Prueba de integración', id_categoria=category,
        precio=12.5, imagen_url='https://example.com/product.jpg', material='Lino', genero='Mujer', activo=False)
    result = client.post('/api/products', headers=ORIGIN, json=product)
    assert result.status_code == 201, result.text
    pid = result.json()['id']
    assert client.put(f'/api/products/{pid}', headers=ORIGIN, json={**product,'precio': 15}).status_code == 200
    assert client.patch(f'/api/products/{pid}/visibility', headers=ORIGIN, json={'activo': True}).status_code == 200
    variant = dict(sku=f'TEST-{suffix}', talla='M', color='Arena', stock=8, stock_minimo=2)
    response = client.post(f'/api/products/{pid}/variants', headers=ORIGIN, json=variant)
    assert response.status_code == 201, response.text
    vid = response.json()['id']
    assert client.patch(f'/api/inventory/{vid}', headers=ORIGIN, json={'stock': 11,'anterior': 7,'motivo': 'Reposición'}).status_code == 409
    assert db.execute('SELECT stock FROM variante_producto WHERE id=%s', (vid,)).fetchone()['stock'] == 8
    assert client.patch(f'/api/inventory/{vid}', headers=ORIGIN, json={'stock': 11,'anterior': 8,'motivo': 'Reposición'}).status_code == 200
    movements = db.execute('SELECT sum(cantidad) cantidad FROM movimiento_inventario WHERE id_variante=%s', (vid,)).fetchone()
    assert movements['cantidad'] == 11
    assert client.patch(f'/api/inventory/{vid}', headers=ORIGIN, json={'stock': -1,'anterior': 11,'motivo': 'Inválido'}).status_code == 422
    assert client.patch(f'/api/users/{admin_id}', headers=ORIGIN, json={'rol': 'cliente','activo': False}).status_code == 409
    assert client.patch(f'/api/users/{client_id}', headers=ORIGIN, json={'rol': 'admin','activo': True}).status_code == 200
    assert db.execute('SELECT r.nombre FROM usuario u JOIN rol r ON r.id=u.id_rol WHERE u.id=%s', (client_id,)).fetchone()['nombre'] == 'admin'

def test_order_requires_confirmed_payment_and_valid_transition(context):
    client, db, _, _, _, client_id = context
    assert sign_in(context).status_code == 200
    oid = uuid4()
    db.execute('''INSERT INTO pedido(id,id_usuario,clave_idempotencia,solicitud,entrega,subtotal,envio,estado)
        VALUES (%s,%s,%s,'{}','{}',100,0,'pagado')''', (oid,client_id,uuid4()))
    assert client.patch(f'/api/orders/{oid}', headers=ORIGIN, json={'estado':'enviado'}).status_code == 409
    db.execute("INSERT INTO pago(id_pedido,monto,metodo,estado) VALUES (%s,100,'test','confirmado')", (oid,))
    assert client.patch(f'/api/orders/{oid}', headers=ORIGIN, json={'estado':'entregado'}).status_code == 409
    assert client.patch(f'/api/orders/{oid}', headers=ORIGIN, json={'estado':'enviado'}).status_code == 200
    assert client.patch(f'/api/orders/{oid}', headers=ORIGIN, json={'estado':'entregado'}).status_code == 200
    assert client.patch(f'/api/orders/{oid}', headers=ORIGIN, json={'estado':'enviado'}).status_code == 409
