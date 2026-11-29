import { useAdmin } from "../../Hooks/useAdmin.js";
import { Stat } from "../../Components/UI/Stat.jsx";
import { money, today } from "../../Utils/format.js";
import { PanelTitle } from "../../Components/UI/PanelTitle.jsx";
import { Chart } from "../../Components/Charts/Chart.jsx";
import { Icon } from "../../Components/UI/Icon.jsx";
import { OrdersTable } from "../../Components/Orders/OrdersTable.jsx";
import { Badge } from "../../Components/UI/Badge.jsx";
import { Empty } from "../../Components/UI/Empty.jsx";
import { Ranking } from "../../Components/Dashboard/Ranking.jsx";

export default function DashboardPage() {
  const {
    data,
    orders,
    products,
    lowStock,
    users,
    totalSales,
    period,
    setPeriod,
    periods,
    sales,
    go,
    openOrder,
    setStockEdit,
  } = useAdmin();
  return (
    <>
      <div className="stats five">
        <Stat
          label="Ventas del día"
          value={money(data.sales.find((s) => s.fecha === today())?.total)}
          note="Solo pagos confirmados"
          icon="wallet"
        />
        <Stat
          label="Pedidos hoy"
          value={
            orders.filter(
              (o) =>
                new Date(o.creado_en).toLocaleDateString("en-CA", {
                  timeZone: "America/Lima",
                }) === today(),
            ).length
          }
          note={`${orders.filter((o) => o.estado === "pagado").length} por despachar`}
          icon="Pedidos"
        />
        <Stat
          label="Prendas activas"
          value={products.filter((p) => p.activo).length}
          note="En tu boutique digital"
          icon="Productos"
        />
        <Stat
          label="Stock crítico"
          value={`${lowStock.length} ref.`}
          note="Variantes por reponer"
          icon="alert"
          danger
        />
        <Stat
          label="El Club Vicky"
          value={users.filter((u) => u.rol === "cliente").length}
          note="Clientes registrados"
          icon="Usuarios"
        />
      </div>
      <div className="dashboard-grid">
        <div className="main-column">
          <section className="panel sales-panel">
            <PanelTitle
              eyebrow="RENDIMIENTO COMERCIAL"
              title="Ventas de tu boutique"
            >
              <span className="legend">
                <i />
                Canal digital
              </span>
            </PanelTitle>
            <div className="chart-summary">
              <strong>{money(totalSales)}</strong>
              <select
                aria-label="Período de ventas"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
              >
                {periods.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <Chart sales={sales} />
            <div className="insight">
              <Icon name="Reportes" size={16} />
              <span>
                Las pequeñas decisiones de hoy hacen crecer tu boutique.
              </span>
              <button className="text-button" onClick={() => go("Reportes")}>
                Ver analítica
              </button>
            </div>
          </section>
          <section className="panel">
            <PanelTitle
              eyebrow="FLUJO DE DESPACHO"
              title="Últimos Pedidos Realizados"
            >
              <button className="text-button" onClick={() => go("Pedidos")}>
                Ver todos los pedidos
              </button>
            </PanelTitle>
            <OrdersTable rows={orders.slice(0, 5)} open={openOrder} compact />
          </section>
        </div>
        <div className="side-column">
          <section className="panel alert-panel">
            <PanelTitle title="Stock Crítico">
              <Badge tone="red">{lowStock.length} alertas</Badge>
            </PanelTitle>
            <p className="subtle">
              Piezas que necesitan un poco de atención para seguir acompañando a
              tus clientes.
            </p>
            {lowStock.slice(0, 3).map((v) => (
              <div className="stock-alert" key={v.id}>
                <div>
                  <strong>{v.producto.nombre}</strong>
                  <Badge tone="red">{v.stock} uds</Badge>
                </div>
                <small>
                  Talla {v.talla} · {v.color}
                </small>
                <button
                  onClick={() => {
                    go("Inventario");
                    setStockEdit(v);
                  }}
                >
                  Revisar existencias
                </button>
              </div>
            ))}
            {!lowStock.length && (
              <Empty>Todo en orden. Tu stock está al día.</Empty>
            )}
            <button
              className="text-button full"
              onClick={() => go("Inventario")}
            >
              Gestionar todo el inventario
            </button>
          </section>
          <Ranking data={data} />
        </div>
      </div>
    </>
  );
}
