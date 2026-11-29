import { useAdmin } from "../../Hooks/useAdmin.js";
import { Stat } from "../../Components/UI/Stat.jsx";
import { money } from "../../Utils/format.js";
import { Search } from "../../Components/UI/Search.jsx";
import { ProductPhoto } from "../../Components/UI/ProductPhoto.jsx";
import { Badge } from "../../Components/UI/Badge.jsx";
import { Icon } from "../../Components/UI/Icon.jsx";
import { Empty } from "../../Components/UI/Empty.jsx";

export default function ProductsPage() {
  const {
    inventory,
    products,
    lowStock,
    query,
    search,
    tabs,
    categories,
    paginate,
    visibleProducts,
    busy,
    mutate,
    setEditor,
    setVariantProduct,
    pagination,
  } = useAdmin();
  return (
    <>
      <div className="stats">
        <Stat
          label="Total prendas"
          value={inventory.reduce((s, v) => s + v.stock, 0)}
          note="Unidades en inventario"
          icon="Productos"
        />
        <Stat
          label="Referencias activas"
          value={products.filter((p) => p.activo).length}
          note="Visibles en la tienda"
          icon="check"
        />
        <Stat
          label="Bajo stock / quiebre"
          value={lowStock.length}
          note="Variantes por reponer"
          icon="alert"
        />
        <Stat
          label="Valorización catálogo"
          value={money(
            products.reduce((s, p) => s + p.stock * Number(p.precio), 0),
          )}
          note="A precio de venta"
          icon="wallet"
        />
      </div>
      <div className="filter-bar">
        <Search query={query} onChange={search} />
        {tabs(["Todos", "Mujer", "Hombre", "Unisex"].map((x) => [x]))}
        {categories}
      </div>
      <section className="panel table-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Prenda & SKU</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock total</th>
                <th>Estado</th>
                <th>Tienda</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {paginate(visibleProducts).map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="product-cell">
                      <ProductPhoto product={p} />
                      <div>
                        <strong>{p.nombre}</strong>
                        <small>{p.id}</small>
                        <small>{p.material}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="category-chip">{p.categoria}</span>
                  </td>
                  <td className="nowrap">{money(p.precio)}</td>
                  <td>
                    {p.stock} unidades
                    <small>{p.variantes.length} variantes</small>
                  </td>
                  <td>
                    <Badge
                      tone={!p.activo ? "sand" : p.stock === 0 ? "neutral" : ""}
                    >
                      {!p.activo
                        ? "Oculto"
                        : p.stock === 0
                          ? "Agotado"
                          : "Activo"}
                    </Badge>
                  </td>
                  <td>
                    <button
                      className={`switch ${p.activo ? "on" : ""}`}
                      role="switch"
                      aria-checked={p.activo}
                      aria-label={`Visibilidad de ${p.nombre}`}
                      disabled={busy}
                      onClick={() =>
                        mutate(
                          `/products/${p.id}/visibility`,
                          "PATCH",
                          {
                            activo: !p.activo,
                          },
                          (d) => ({
                            ...d,
                            products: d.products.map((x) =>
                              x.id === p.id
                                ? {
                                    ...x,
                                    activo: !p.activo,
                                  }
                                : x,
                            ),
                          }),
                        )
                      }
                    >
                      <span />
                    </button>
                  </td>
                  <td className="nowrap">
                    <button
                      className="icon-button"
                      aria-label={`Editar ${p.nombre}`}
                      onClick={() => setEditor(p)}
                    >
                      <Icon name="edit" />
                    </button>
                    <button
                      className="icon-button"
                      aria-label={`Añadir variante de ${p.nombre}`}
                      onClick={() => setVariantProduct(p)}
                    >
                      <Icon name="plus" size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!visibleProducts.length && <Empty />}
        </div>
      </section>
      {pagination(visibleProducts)}
    </>
  );
}
