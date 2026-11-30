"""Load 52 visually reviewed catalog products without changing existing stock.

Run from server: .venv/Scripts/python.exe load_catalog_expansion.py --apply
Without --apply, validates against the database and rolls back.
Photo metadata source:
https://huggingface.co/spaces/Agents-MCP-Hackathon/Min-StyleMatch-AI/tree/main/sample_clothing_dataset
Prices and stock are illustrative; material composition is deliberately unspecified.
"""
import argparse
import json
import os
from collections import Counter
from decimal import Decimal
from pathlib import Path

import certifi
import psycopg
from psycopg.rows import dict_row
from app.core import config
from app.schemas.products import Product, Variant

MANIFEST = Path(__file__).parent / 'data/catalog_expansion_2026.json'


def load(db):
    products = json.loads(MANIFEST.read_text(encoding='utf-8'))
    assert len(products) == 52
    assert len({p['nombre'].strip().casefold() for p in products}) == 52
    assert len({p['imagen_url'] for p in products}) == 52
    assert len({p['image_sha256'] for p in products}) == 52
    groups = Counter((p['genero'], p['categoria']) for p in products)
    assert len(groups) == 13 and set(groups.values()) == {4}
    db.execute('SELECT pg_advisory_xact_lock(20261201)')
    categories = {r['nombre']: r['id'] for r in db.execute('SELECT id,nombre FROM categoria').fetchall()}
    existing = db.execute('SELECT id,nombre,imagen_url FROM producto').fetchall()
    existing_ids = {r['id'] for r in existing}
    for p in products:
        Product(**{**p, 'id_categoria': categories[p['categoria']]})
        conflicts = [r for r in existing if r['id'] != p['id'] and (
            r['nombre'].strip().casefold() == p['nombre'].strip().casefold() or r['imagen_url'] == p['imagen_url'])]
        if conflicts:
            raise ValueError(f"Nombre o fotografía ya utilizados: {p['nombre']}")
    created = variants = units = 0
    for p in products:
        if p['id'] in existing_ids:
            continue
        db.execute('''INSERT INTO producto(id,id_categoria,nombre,descripcion,precio,imagen_url,
            material,genero,ajuste,etiqueta,activo) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,'NUEVO',true)''',
            (p['id'],categories[p['categoria']],p['nombre'],p['descripcion'],Decimal(p['precio']),
             p['imagen_url'],p['material'],p['genero'],p['ajuste']))
        color = db.execute('''INSERT INTO color(nombre) VALUES (%s) ON CONFLICT(nombre)
            DO UPDATE SET nombre=excluded.nombre RETURNING id''',(p['color'],)).fetchone()['id']
        for index, size in enumerate(p['tallas']):
            sku = f"COL-{p['source_id']}-{index+1}"
            Variant(sku=sku,talla=size,color=p['color'],stock=p['stock_por_talla'],stock_minimo=p['stock_minimo'])
            size_id = db.execute('''INSERT INTO talla(nombre) VALUES (%s) ON CONFLICT(nombre)
                DO UPDATE SET nombre=excluded.nombre RETURNING id''',(size,)).fetchone()['id']
            variant = db.execute('''INSERT INTO variante_producto(id_producto,id_talla,id_color,sku,stock,stock_minimo)
                VALUES (%s,%s,%s,%s,%s,%s) RETURNING id''',
                (p['id'],size_id,color,sku,p['stock_por_talla'],p['stock_minimo'])).fetchone()['id']
            db.execute('''INSERT INTO movimiento_inventario(id_variante,cantidad,motivo)
                VALUES (%s,%s,'Carga inicial de colección: existencias de ejemplo')''',
                (variant,p['stock_por_talla']))
            variants += 1
            units += p['stock_por_talla']
        occasions = ['casual']
        if p['categoria'] in ('Abrigos','Vestidos','Sacos','Camisas'):
            occasions += ['elegante','especial']
        db.execute('''INSERT INTO producto_ocasion(id_producto,id_ocasion,afinidad)
            SELECT %s,id,85 FROM ocasion WHERE codigo=ANY(%s)''',(p['id'],occasions))
        created += 1
    return dict(created=created,skipped=52-created,variants=variants,units=units,
                categories=[dict(gender=g,category=c,products=n) for (g,c),n in groups.items()])


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    with psycopg.connect(os.environ['DATABASE_URL'],sslrootcert=certifi.where(),row_factory=dict_row) as db:
        with db.pipeline():
            result = load(db)
        if not args.apply:
            db.rollback()
        result['committed'] = args.apply
    print(json.dumps(result,ensure_ascii=False,indent=2))
