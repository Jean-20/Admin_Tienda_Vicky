PRODUCT_SQL = '''SELECT p.*,c.nombre categoria,
    coalesce((SELECT sum(stock) FROM variante_producto WHERE id_producto=p.id),0) stock,
    coalesce((SELECT jsonb_agg(jsonb_build_object('id',v.id,'sku',v.sku,'talla',t.nombre,
    'color',co.nombre,'stock',v.stock,'stock_minimo',v.stock_minimo)) FROM variante_producto v
    JOIN talla t ON t.id=v.id_talla JOIN color co ON co.id=v.id_color WHERE v.id_producto=p.id),'[]') variantes
    FROM producto p JOIN categoria c ON c.id=p.id_categoria ORDER BY p.nombre'''
