import { useAdmin } from "../../Hooks/useAdmin.js";
import { Modal } from "../UI/Modal.jsx";

export default function VariantEditor() {
  const { variantProduct, setVariantProduct, mutate, error, busy } = useAdmin();
  return (
    <Modal
      title={`Nueva variante · ${variantProduct.nombre}`}
      eyebrow="TALLAS & COLORES"
      close={() => setVariantProduct(null)}
    >
      <form
        className="product-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.currentTarget));
          const payload = {
            ...f,
            stock: Number(f.stock),
            stock_minimo: Number(f.stock_minimo),
          };
          if (
            await mutate(
              `/products/${variantProduct.id}/variants`,
              "POST",
              payload,
              (d) => ({
                ...d,
                products: d.products.map((p) =>
                  p.id === variantProduct.id
                    ? {
                        ...p,
                        stock: Number(p.stock) + payload.stock,
                        variantes: [
                          ...p.variantes,
                          {
                            ...payload,
                            id: `demo-${Date.now()}`,
                          },
                        ],
                      }
                    : p,
                ),
              }),
            )
          )
            setVariantProduct(null);
        }}
      >
        <div className="form-grid">
          <label>
            SKU
            <input name="sku" required maxLength={100} />
          </label>
          <label>
            Talla
            <input name="talla" required maxLength={30} placeholder="M" />
          </label>
          <label>
            Color
            <input name="color" required maxLength={60} placeholder="Arena" />
          </label>
          <label>
            Stock inicial
            <input
              name="stock"
              type="number"
              min="0"
              max="1000000"
              defaultValue="0"
              required
            />
          </label>
          <label>
            Stock mínimo
            <input
              name="stock_minimo"
              type="number"
              min="0"
              max="1000000"
              defaultValue="2"
              required
            />
          </label>
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button type="button" onClick={() => setVariantProduct(null)}>
            Cancelar
          </button>
          <button className="primary" disabled={busy}>
            Crear variante
          </button>
        </div>
      </form>
    </Modal>
  );
}
