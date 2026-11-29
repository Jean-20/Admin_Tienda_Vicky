import { date, money } from "../../Utils/format.js";
import { Badge } from "../UI/Badge.jsx";
import { statuses } from "../../Constants/navigation.js";
import { Empty } from "../UI/Empty.jsx";

export function OrdersTable({ rows, open, compact = false }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>N.º pedido</th>
            <th>Cliente</th>
            {!compact && <th>Prendas</th>}
            <th>Total</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o.id} className="clickable" onClick={() => open(o)}>
              <td>
                <button className="text-button" onClick={() => open(o)}>
                  #VK-{o.id.slice(-6).toUpperCase()}
                </button>
                <small>{date(o.creado_en)}</small>
              </td>
              <td>
                {o.cliente}
                <small>{o.correo}</small>
              </td>
              {!compact && (
                <td>{o.items.reduce((s, i) => s + i.cantidad, 0)} prendas</td>
              )}
              <td className="nowrap">{money(o.total)}</td>
              <td>
                <Badge
                  tone={
                    o.estado === "pendiente_pago"
                      ? "sand"
                      : o.estado === "cancelado"
                        ? "red"
                        : ""
                  }
                >
                  {statuses[o.estado]}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <Empty>Aún no hay pedidos.</Empty>}
    </div>
  );
}
