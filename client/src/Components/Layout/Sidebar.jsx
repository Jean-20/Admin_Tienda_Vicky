import { useAdmin } from "../../Hooks/useAdmin.js";
import { navigation } from "../../Constants/navigation.js";
import { Icon } from "../UI/Icon.jsx";

export default function Sidebar() {
  const { mobile, go, section, demo, data, user } = useAdmin();
  return (
    <aside className={`sidebar ${mobile ? "open" : ""}`}>
      <a className="wordmark" href="#" onClick={() => go("Dashboard")}>
        vicky<span>EST. 2026</span>
      </a>
      <div className="admin-label">● PANEL {user.rol === "almacenista" ? "ALMACÉN" : "ADMIN"}</div>
      <nav aria-label="Navegación principal">
        {navigation.filter((n) => user.rol !== "almacenista" || n === "Inventario").map((n) => (
          <button
            key={n}
            className={section === n ? "nav-active" : ""}
            onClick={() => go(n)}
          >
            <Icon name={n} />
            {n}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="system-status">
          <div>
            <span className="eyebrow">SISTEMA</span>
            <span>
              <i />
              {demo ? "Demostración" : "Conectado"}
            </span>
          </div>
          <small>
            {demo ? "Datos ilustrativos" : "Base compartida · Neon"}
          </small>
        </div>
        <a
          className="store-link"
          href={data.storefront}
          target="_blank"
          rel="noreferrer"
        >
          <Icon name="Inventario" size={16} /> Ver tienda en vivo{" "}
          <Icon name="link" size={14} />
        </a>
        <small className="sidebar-footer">
          Hecho para cuidar cada detalle.
        </small>
      </div>
    </aside>
  );
}
