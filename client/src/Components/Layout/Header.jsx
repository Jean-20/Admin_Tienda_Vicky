import { useAdmin } from "../../Hooks/useAdmin.js";
import { Icon } from "../UI/Icon.jsx";

export default function Header() {
  const {
    setMobile,
    mobile,
    searchRef,
    query,
    search,
    section,
    setSection,
    go,
    setFilter,
    lowStock,
    user,
    demo,
    logout,
  } = useAdmin();
  return (
    <header className="topbar">
      <button
        className="mobile-menu icon-button"
        onClick={() => setMobile(!mobile)}
        aria-label="Abrir menú"
      >
        <Icon name="Dashboard" />
      </button>
      <div className="global-search">
        <Icon name="search" />
        <input
          ref={searchRef}
          value={query}
          onChange={(e) => {
            search(e.target.value);
            if (section === "Dashboard") setSection("Productos");
          }}
          placeholder="Buscar pedidos, prendas, clientes…"
          aria-label="Búsqueda global"
        />
        <kbd>Ctrl K</kbd>
      </div>
      <span className="location">
        <Icon name="Inventario" size={16} /> Boutique Vicky · Perú
      </span>
      <div className="topbar-right">
        <button
          className="icon-button notification"
          aria-label="Ver alertas de inventario"
          onClick={() => {
            go("Inventario");
            setFilter("Stock bajo");
          }}
        >
          <Icon name="bell" />
          {!!lowStock.length && <i />}
        </button>
        <div className="profile">
          <strong>{user.nombre}</strong>
          <small>{demo ? "Vista previa" : user.rol === "almacenista" ? "Almacenista" : "Administrador"}</small>
        </div>
        <span className="avatar">
          <Icon name="user" />
        </span>
        <button
          className="icon-button"
          onClick={logout}
          aria-label="Cerrar sesión"
        >
          <Icon name="exit" />
        </button>
      </div>
    </header>
  );
}
