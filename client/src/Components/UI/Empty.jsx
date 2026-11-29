import { Icon } from "./Icon.jsx";

export function Empty({ children = "No hay registros para estos filtros." }) {
  return (
    <div className="empty">
      <Icon name="Inventario" size={32} />
      <p>{children}</p>
    </div>
  );
}
