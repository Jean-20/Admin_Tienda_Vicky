import { useAdmin } from "../../Hooks/useAdmin.js";
import { Stat } from "../../Components/UI/Stat.jsx";
import { Search } from "../../Components/UI/Search.jsx";
import { statuses } from "../../Constants/navigation.js";
import { OrdersTable } from "../../Components/Orders/OrdersTable.jsx";
import { PanelTitle } from "../../Components/UI/PanelTitle.jsx";
import { Icon } from "../../Components/UI/Icon.jsx";
import { Badge } from "../../Components/UI/Badge.jsx";
import { money } from "../../Utils/format.js";

export default function OrdersPage() {
  const {
    orders,
    query,
    search,
    tabs,
    selected,
    paginate,
    visibleOrders,
    setSelected,
    pagination,
    busy,
    mutate,
  } = useAdmin();
  return (
    <>
      <div className="stats three">
        <Stat
          label="Pendientes de despacho"
          value={orders.filter((o) => o.estado === "pagado").length}
          note="Pedidos pagados"
          icon="Pedidos"
        />
        <Stat
          label="Entregados"
          value={orders.filter((o) => o.estado === "entregado").length}
          note="Compras completadas"
          icon="check"
        />
        <Stat
          label="Por confirmar"
          value={orders.filter((o) => o.estado === "pendiente_pago").length}
          note="Pendientes de pago"
          icon="wallet"
        />
      </div>
      <div className="filter-bar">
        <Search
          query={query}
          onChange={search}
          placeholder="Buscar pedido, cliente o correo…"
        />
        {tabs([["Todos"], ...Object.entries(statuses)])}
      </div>
      <div className={`detail-grid ${selected ? "" : "no-detail"}`}>
        <section className="panel table-panel">
          <OrdersTable
            rows={paginate(visibleOrders)}
            open={(o) => setSelected(o)}
          />
          {pagination(visibleOrders)}
        </section>
        {selected && (
          <section className="panel detail-panel">
            <PanelTitle
              eyebrow="DETALLE DE ORDEN · CANAL E-COMMERCE"
              title={`#VK-${selected.id.slice(-6).toUpperCase()}`}
            >
              <button
                className="icon-button"
                aria-label="Cerrar detalle"
                onClick={() => setSelected(null)}
              >
                <Icon name="close" />
              </button>
            </PanelTitle>
            <Badge>{statuses[selected.estado]}</Badge>
            <div className="fulfillment">
              {["pagado", "enviado", "entregado"].map((s, i) => (
                <div
                  className={
                    ["pagado", "enviado", "entregado"].indexOf(
                      selected.estado,
                    ) >= i
                      ? "done"
                      : ""
                  }
                  key={s}
                >
                  <span>
                    <Icon name="check" size={14} />
                  </span>
                  {statuses[s]}
                </div>
              ))}
            </div>
            <div className="order-box">
              <div className="eyebrow">CLIENTE</div>
              <strong>{selected.cliente}</strong>
              <small>{selected.correo}</small>
            </div>
            <div className="order-box">
              <div className="eyebrow">DATOS DE ENTREGA</div>
              {Object.entries(selected.entrega || {}).map(([k, v]) => (
                <p key={k}>
                  <span className="subtle">{k}: </span>
                  {typeof v === "object" ? JSON.stringify(v) : String(v)}
                </p>
              ))}
            </div>
            <div className="order-box">
              <div className="eyebrow">PAGOS REGISTRADOS</div>
              {(selected.pagos || []).map((p) => <p key={p.id}>
                {p.metodo === "tarjeta_prueba" || p.proveedor === "demo_seed" ? "Pago simulado · sin cobro real" : p.metodo} · {p.estado} · {money(p.monto)}
              </p>)}
              {!selected.pagos?.length && <p>Sin pagos registrados.</p>}
            </div>
            <div className="eyebrow">PRENDAS EN EL PEDIDO</div>
            {selected.items.map((item, i) => (
              <div className="order-line" key={i}>
                <div>
                  {item.nombre}
                  <small>
                    {item.color} · Talla {item.talla} · Cant. {item.cantidad}
                  </small>
                </div>
                <strong>{money(item.precio)}</strong>
              </div>
            ))}
            <div className="order-total">
              <div>
                Subtotal<span>{money(selected.subtotal)}</span>
              </div>
              <div>
                Envío<span>{money(selected.envio)}</span>
              </div>
              <div>
                <strong>Total facturado</strong>
                <strong>{money(selected.total)}</strong>
              </div>
            </div>
            {["pagado", "enviado"].includes(selected.estado) && (
              <button
                className="primary full"
                disabled={busy}
                onClick={async () => {
                  const estado =
                    selected.estado === "pagado" ? "enviado" : "entregado";
                  if (
                    await mutate(
                      `/orders/${selected.id}`,
                      "PATCH",
                      {
                        estado,
                      },
                      (d) => ({
                        ...d,
                        orders: d.orders.map((o) =>
                          o.id === selected.id
                            ? {
                                ...o,
                                estado,
                              }
                            : o,
                        ),
                      }),
                    )
                  )
                    setSelected({
                      ...selected,
                      estado,
                    });
                }}
              >
                <Icon name="check" />
                Marcar como{" "}
                {selected.estado === "pagado" ? "enviado" : "entregado"}
              </button>
            )}
          </section>
        )}
      </div>
    </>
  );
}
