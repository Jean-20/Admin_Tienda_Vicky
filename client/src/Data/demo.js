import catalog from "./catalog-demo.json";
import { photo } from "../Utils/format";
export function demoData() {
  const categories = [...new Set(catalog.map((p) => p.category))].map(
    (nombre, i) => ({ id: i + 1, nombre }),
  );
  const products = catalog
    .map((p, i) => ({
      id: p.id,
      nombre: p.name,
      descripcion: p.description,
      precio: p.price,
      imagen_url: photo(p.image),
      material: p.material,
      genero: p.gender,
      ajuste: "Relajada",
      etiqueta: p.tag,
      activo: true,
      categoria: p.category,
      id_categoria: categories.find((c) => c.nombre === p.category).id,
      variantes: p.sizes.map((talla, j) => ({
        id: `${i}-${j}`,
        sku: `VKY-${String(i + 1).padStart(3, "0")}-${talla}`,
        talla,
        color: p.colors[0],
        stock: (i + j) % 7 === 0 ? 1 : 5 + j,
        stock_minimo: 3,
      })),
    }))
    .map((p) => ({
      ...p,
      stock: p.variantes.reduce((s, v) => s + v.stock, 0),
    }));
  const names = [
    "Camila Valdivia",
    "Sofía Mendoza",
    "Luciana Ugarte",
    "Adriana Ramos",
    "Mariana Solar",
  ];
  const orders = names.map((cliente, i) => ({
    id: `demo-240${8 - i}`,
    cliente,
    correo: "cliente@example.com",
    estado: ["pagado", "enviado", "pendiente_pago", "entregado", "pagado"][i],
    creado_en: new Date().toISOString(),
    subtotal: products[i].precio,
    envio: 0,
    total: products[i].precio,
    entrega: { direccion: "Dirección ilustrativa, Lima" },
    items: [
      {
        nombre: products[i].nombre,
        talla: "M",
        color: "Arena",
        cantidad: 1,
        precio: products[i].precio,
      },
    ],
  }));
  return {
    products,
    orders,
    categories,
    users: names.map((nombre, i) => ({
      id: "demo-" + i,
      nombre,
      correo: `cliente${i + 1}@example.com`,
      rol: "cliente",
      activo: true,
      creado_en: new Date().toISOString(),
    })),
    sales: Array.from({ length: 14 }, (_, i) => ({
      fecha: new Date(Date.now() - (13 - i) * 86400000).toLocaleDateString(
        "en-CA",
        { timeZone: "America/Lima" },
      ),
      total: [
        430, 650, 590, 1100, 930, 860, 760, 920, 1460, 1920, 1690, 2240, 1850,
        2120,
      ][i],
      pedidos: 5 + i,
    })),
    ranking: products
      .slice(0, 5)
      .map((p, i) => ({
        id: p.id,
        unidades: 42 - i * 6,
        ingresos: p.precio * (42 - i * 6),
      })),
    storefront: "http://localhost:5173",
  };
}
