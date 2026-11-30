import { useAdmin } from "../../Hooks/useAdmin.js";
import { Stat } from "../../Components/UI/Stat.jsx";
import { Search } from "../../Components/UI/Search.jsx";
import { ProductPhoto } from "../../Components/UI/ProductPhoto.jsx";
import { Badge } from "../../Components/UI/Badge.jsx";
import { Icon } from "../../Components/UI/Icon.jsx";
import { Empty } from "../../Components/UI/Empty.jsx";

export default function InventoryPage() {
  const {
    user,
    products,
    inventory,
    lowStock,
    query,
    search,
    categories,
    tabs,
    paginate,
    visibleInventory,
    setStockEdit,
    pagination,
  } = useAdmin();
  return (
    <>
      <div className="stats">
        <Stat
          label="Referencias activas"
          value={products.filter((p) => p.activo).length}
          note="SKUs del catálogo"
          icon="Productos"
        />
        <Stat
          label="Prendas físicas"
          value={inventory.reduce((s, v) => s + v.stock, 0)}
          note="Unidades disponibles en total"
          icon="Inventario"
        />
        <Stat
          label="Bajo umbral"
          value={lowStock.filter((v) => v.stock > 0).length}
          note="Próximas a rotura de stock"
          icon="alert"
        />
        <Stat
          label="Rotura de existencias"
          value={lowStock.filter((v) => v.stock === 0).length}
          note="Variantes sin unidades"
          icon="alert"
          danger
        />
      </div>
      <section className="panel table-panel">
        <div className="filter-bar inset">
          <Search
            query={query}
            onChange={search}
            placeholder="Buscar SKU, prenda, talla…"
          />
          {categories}
          {tabs(
            ["Todos", "Disponible", "Stock bajo", "Agotado"].map((x) => [x]),
          )}
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>SKU / Producto</th>
                <th>Talla</th>
                <th>Color</th>
                <th>Stock actual</th>
                <th>Mínimo</th>
                <th>Estado</th>
                {user.rol !== "almacenista" && <th>Ajustar</th>}
              </tr>
            </thead>
            <tbody>
              {paginate(visibleInventory).map((v) => (
                <tr key={v.id}>
                  <td>
                    <div className="product-cell">
                      <ProductPhoto product={v.producto} />
                      <div>
                        {v.producto.nombre}
                        <small>{v.sku}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="category-chip">{v.talla}</span>
                  </td>
                  <td>{v.color}</td>
                  <td>
                    {v.stock} uds
                    <div className="stock-bar">
                      <i
                        style={{
                          width: `${Math.min(100, (v.stock / Math.max(v.stock_minimo * 4, 1)) * 100)}%`,
                        }}
                      />
                    </div>
                  </td>
                  <td>{v.stock_minimo} uds</td>
                  <td>
                    <Badge
                      tone={
                        v.stock === 0
                          ? "neutral"
                          : v.stock <= v.stock_minimo
                            ? "sand"
                            : ""
                      }
                    >
                      {v.stock === 0
                        ? "Agotado"
                        : v.stock <= v.stock_minimo
                          ? "Stock bajo"
                          : "Disponible"}
                    </Badge>
                  </td>
                  {user.rol !== "almacenista" && <td>
                    <button
                      className="icon-button"
                      aria-label={`Ajustar ${v.sku}`}
                      onClick={() => setStockEdit(v)}
                    >
                      <Icon name="edit" />
                    </button>
                  </td>}
                </tr>
              ))}
            </tbody>
          </table>
          {!visibleInventory.length && <Empty />}
        </div>
      </section>
      {pagination(visibleInventory)}
    </>
  );
}
