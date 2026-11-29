import { useAdmin } from "../../Hooks/useAdmin.js";
import { Modal } from "../UI/Modal.jsx";
import { ProductPhoto } from "../UI/ProductPhoto.jsx";

export default function StockEditor() {
  const { setStockEdit, mutate, stockEdit, error, busy } = useAdmin();
  return (
    <Modal
      title="Ajustar existencias"
      eyebrow="CONTROL DE INVENTARIO"
      close={() => setStockEdit(null)}
    >
      <form
        className="product-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const stock = Number(f.get("stock"));
          if (
            await mutate(
              `/inventory/${stockEdit.id}`,
              "PATCH",
              {
                stock,
                anterior: stockEdit.stock,
                motivo: f.get("motivo"),
              },
              (d) => ({
                ...d,
                products: d.products.map((p) =>
                  p.id === stockEdit.producto.id
                    ? {
                        ...p,
                        stock: Number(p.stock) + stock - stockEdit.stock,
                        variantes: p.variantes.map((v) =>
                          v.id === stockEdit.id
                            ? {
                                ...v,
                                stock,
                              }
                            : v,
                        ),
                      }
                    : p,
                ),
              }),
            )
          )
            setStockEdit(null);
        }}
      >
        <div className="product-cell">
          <ProductPhoto product={stockEdit.producto} />
          <div>
            <h2>{stockEdit.producto.nombre}</h2>
            <small>
              {stockEdit.sku} · {stockEdit.talla} · {stockEdit.color}
            </small>
          </div>
        </div>
        <label>
          Nuevo stock total
          <input
            name="stock"
            type="number"
            min="0"
            max="1000000"
            step="1"
            defaultValue={stockEdit.stock}
            required
          />
        </label>
        <label>
          Motivo del ajuste
          <textarea
            name="motivo"
            minLength={3}
            maxLength={300}
            required
            placeholder="Ej. Reposición de almacén"
          />
        </label>
        <p className="subtle">
          Se registrará el movimiento con tu usuario. Stock actual:{" "}
          {stockEdit.stock} unidades.
        </p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button type="button" onClick={() => setStockEdit(null)}>
            Cancelar
          </button>
          <button className="primary" disabled={busy}>
            Guardar ajuste
          </button>
        </div>
      </form>
    </Modal>
  );
}
