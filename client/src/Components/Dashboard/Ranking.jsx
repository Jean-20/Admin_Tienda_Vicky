import { PanelTitle } from "../UI/PanelTitle.jsx";
import { ProductPhoto } from "../UI/ProductPhoto.jsx";
import { money } from "../../Utils/format.js";
import { Empty } from "../UI/Empty.jsx";

export function Ranking({ data }) {
  return (
    <section className="panel">
      <PanelTitle eyebrow="FAVORITOS DEL PÚBLICO" title="Más vendidos">
        <span className="subtle">Histórico</span>
      </PanelTitle>
      {data.ranking.length ? (
        data.ranking.slice(0, 5).map((r, i) => {
          const p = data.products.find((p) => p.id === r.id);
          return (
            p && (
              <div className="rank-item" key={r.id}>
                <ProductPhoto product={p} />
                <div>
                  <strong>{p.nombre}</strong>
                  <small>{r.unidades} unidades vendidas</small>
                  <small>{money(r.ingresos)} en ingresos</small>
                </div>
                <span className="rank-number">#{i + 1}</span>
              </div>
            )
          );
        })
      ) : (
        <Empty>Las ventas confirmadas aparecerán aquí.</Empty>
      )}
    </section>
  );
}
