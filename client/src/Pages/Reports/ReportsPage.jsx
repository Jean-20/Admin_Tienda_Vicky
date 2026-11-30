import { useAdmin } from "../../Hooks/useAdmin.js";
import { Stat } from "../../Components/UI/Stat.jsx";
import { money } from "../../Utils/format.js";
import { PanelTitle } from "../../Components/UI/PanelTitle.jsx";
import { Badge } from "../../Components/UI/Badge.jsx";
import { Chart } from "../../Components/Charts/Chart.jsx";
import { Empty } from "../../Components/UI/Empty.jsx";
import { Ranking } from "../../Components/Dashboard/Ranking.jsx";

export default function ReportsPage() {
  const {
    periods,
    period,
    setPeriod,
    totalSales,
    soldOrders,
    sales,
    data,
    products,
    lowStock,
    go,
  } = useAdmin();
  return (
    <>
      <div className="report-toolbar">
        {periods.map((p) => (
          <button
            key={p}
            className={period === p ? "primary" : ""}
            onClick={() => setPeriod(p)}
          >
            {p}
          </button>
        ))}
      </div>
      <div className="stats three">
        <Stat
          label="Ventas totales"
          value={money(totalSales)}
          note="Pagos confirmados · período seleccionado"
          icon="wallet"
        />
        <Stat
          label="Volumen de pedidos"
          value={soldOrders}
          note="Compras con pago confirmado"
          icon="Pedidos"
        />
        <Stat
          label="Ticket promedio"
          value={money(soldOrders ? totalSales / soldOrders : 0)}
          note="Ventas / pedidos confirmados"
          icon="Reportes"
        />
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <PanelTitle title="Evolución de ventas por fecha">
            <Badge tone="neutral">{period}</Badge>
          </PanelTitle>
          <p className="subtle">Ingresos registrados en soles (PEN). Incluye las ventas simuladas de prueba.</p>
          <Chart sales={sales} />
        </section>
        <section className="panel">
          <PanelTitle title="Distribución por categoría" />
          <p className="subtle">Participación en ingresos históricos.</p>
          {(() => {
            const groups = data.categories
              .map((c) => ({
                ...c,
                total: data.ranking
                  .filter(
                    (r) =>
                      products.find((p) => p.id === r.id)?.id_categoria ===
                      c.id,
                  )
                  .reduce((s, r) => s + Number(r.ingresos), 0),
              }))
              .filter((c) => c.total > 0);
            const sum = groups.reduce((s, c) => s + c.total, 0);
            return groups.length ? (
              groups.map((c) => (
                <div className="category-report" key={c.id}>
                  <div>
                    {c.nombre}
                    <strong>{Math.round((c.total / sum) * 100)}%</strong>
                  </div>
                  <div className="stock-bar">
                    <i
                      style={{
                        width: `${(c.total / sum) * 100}%`,
                      }}
                    />
                  </div>
                  <small>{money(c.total)}</small>
                </div>
              ))
            ) : (
              <Empty>Sin ventas confirmadas.</Empty>
            );
          })()}
        </section>
        <Ranking data={data} />
        <section className="panel">
          <PanelTitle title="Inventario para revisar">
            <Badge tone="sand">Atención</Badge>
          </PanelTitle>
          <p className="subtle">
            La disponibilidad de tus prendas también forma parte de una buena
            experiencia.
          </p>
          <div className="big-number">{lowStock.length}</div>
          <p>variantes en el umbral mínimo</p>
          <button className="primary" onClick={() => go("Inventario")}>
            Revisar inventario
          </button>
        </section>
      </div>
    </>
  );
}
