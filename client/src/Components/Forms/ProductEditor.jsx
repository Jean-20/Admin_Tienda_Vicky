import { useAdmin } from "../../Hooks/useAdmin.js";
import { Modal } from "../UI/Modal.jsx";
import { photo } from "../../Utils/format.js";
import { Icon } from "../UI/Icon.jsx";
import { Badge } from "../UI/Badge.jsx";

export default function ProductEditor() {
  const { editor, setEditor, mutate, data, error, busy } = useAdmin();
  return (
    <Modal
      title={
        editor.id
          ? `Editar producto: ${editor.nombre}`
          : "Una nueva pieza para tu colección"
      }
      eyebrow="EDICIÓN EN ATELIER"
      close={() => setEditor(null)}
    >
      <form
        className="product-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.currentTarget));
          const payload = {
            ...f,
            id_categoria: Number(f.id_categoria),
            precio: Number(f.precio),
            activo: f.activo === "on",
          };
          const id = editor.id || `demo-${Date.now()}`;
          if (
            await mutate(
              editor.id ? `/products/${editor.id}` : "/products",
              editor.id ? "PUT" : "POST",
              payload,
              (d) => ({
                ...d,
                products: editor.id
                  ? d.products.map((p) =>
                      p.id === editor.id
                        ? {
                            ...p,
                            ...payload,
                            categoria: d.categories.find(
                              (c) => c.id === payload.id_categoria,
                            )?.nombre,
                          }
                        : p,
                    )
                  : [
                      ...d.products,
                      {
                        ...payload,
                        id,
                        categoria: d.categories.find(
                          (c) => c.id === payload.id_categoria,
                        )?.nombre,
                        stock: 0,
                        variantes: [],
                      },
                    ],
              }),
            )
          )
            setEditor(null);
        }}
      >
        <div className="editor-gallery">
          {editor.imagen_url ? (
            <img src={photo(editor.imagen_url)} alt={editor.nombre} />
          ) : (
            <Icon name="Productos" size={60} />
          )}
          <div>
            <div className="eyebrow">IMAGEN DE LA PRENDA</div>
            <p>
              La fotografía y los detalles se comparten con tu boutique digital.
            </p>
            <Badge tone="neutral">Catálogo Vicky</Badge>
          </div>
        </div>
        <div className="form-grid">
          <label>
            Nombre de la prenda
            <input
              name="nombre"
              defaultValue={editor.nombre}
              required
              maxLength={160}
            />
          </label>
          <label>
            Categoría principal
            <select name="id_categoria" defaultValue={editor.id_categoria}>
              {data.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="span-two">
            Descripción editorial
            <textarea
              name="descripcion"
              defaultValue={editor.descripcion}
              rows={3}
              maxLength={5000}
              required
            />
          </label>
          <label>
            Precio de venta (PEN)
            <input
              name="precio"
              type="number"
              min="0.01"
              max="999999"
              step="0.01"
              defaultValue={editor.precio}
              required
            />
          </label>
          <label>
            Composición / material
            <input
              name="material"
              defaultValue={editor.material}
              maxLength={300}
            />
          </label>
          <label className="span-two">
            URL de imagen (HTTPS)
            <input
              name="imagen_url"
              type="url"
              defaultValue={photo(editor.imagen_url)}
              required
              placeholder="https://…"
            />
          </label>
          <label>
            Género
            <select name="genero" defaultValue={editor.genero}>
              {["Mujer", "Hombre", "Unisex"].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
          <label>
            Ajuste
            <select name="ajuste" defaultValue={editor.ajuste}>
              {["Ajustada", "Relajada", "Oversize"].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
          <label>
            Insignia en tienda
            <select name="etiqueta" defaultValue={editor.etiqueta || ""}>
              <option value="">Sin insignia</option>
              {[
                ...new Set([
                  "NUEVO",
                  "BEST SELLER",
                  "SOSTENIBLE",
                  ...(editor.etiqueta ? [editor.etiqueta] : []),
                ]),
              ].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
          <label className="checkbox">
            <input
              name="activo"
              type="checkbox"
              defaultChecked={editor.activo}
            />
            Visible en la tienda
          </label>
        </div>
        <p className="subtle">
          Después de crear una prenda, añade sus tallas y colores con el botón +
          de la tabla. El stock se ajusta en Inventario.
        </p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button type="button" onClick={() => setEditor(null)}>
            Cancelar
          </button>
          <button className="primary" disabled={busy}>
            {busy ? "Guardando…" : "Guardar cambios"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
