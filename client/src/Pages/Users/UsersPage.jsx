import { useState } from "react";
import { useAdmin } from "../../Hooks/useAdmin.js";
import { Stat } from "../../Components/UI/Stat.jsx";
import { Search } from "../../Components/UI/Search.jsx";
import { date } from "../../Utils/format.js";
import { Badge } from "../../Components/UI/Badge.jsx";
import { Icon } from "../../Components/UI/Icon.jsx";
import { Empty } from "../../Components/UI/Empty.jsx";
import { PanelTitle } from "../../Components/UI/PanelTitle.jsx";

export default function UsersPage() {
  const [creating, setCreating] = useState(false);
  const {
    users,
    query,
    search,
    tabs,
    selected,
    paginate,
    visibleUsers,
    setSelected,
    pagination,
    mutate,
    busy,
    user,
  } = useAdmin();
  return (
    <>
      <button className="primary" onClick={() => setCreating(!creating)}>{creating ? "Cerrar formulario" : "Nuevo usuario"}</button>
      {creating && <section className="panel detail-panel">
        <h2>Crear usuario</h2>
        <form onSubmit={async (e) => {
          e.preventDefault();
          const payload = Object.fromEntries(new FormData(e.currentTarget));
          const publicFields = {nombre: payload.nombre, correo: payload.correo, rol: payload.rol};
          if (await mutate("/users", "POST", payload, (d) => ({...d, users: [{...publicFields, id: crypto.randomUUID(), activo: true, creado_en: new Date().toISOString()}, ...d.users]}))) setCreating(false);
        }}>
          <label>Nombre<input name="nombre" required minLength={2} maxLength={150} autoComplete="name" /></label>
          <label>Correo<input name="correo" type="email" required autoComplete="email" /></label>
          <label>Contraseña<input name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" /></label>
          <label>Rol<select name="rol" defaultValue="cliente"><option value="cliente">Cliente</option><option value="admin">Administrador</option><option value="almacenista">Almacenista</option></select></label>
          <p>Administrador: acceso completo. Almacenista: solo consulta de stock.</p>
          <button className="primary" disabled={busy}>Crear usuario</button>
        </form>
      </section>}

      <div className="stats three">
        <Stat
          label="Cuentas totales"
          value={users.length}
          note="Miembros registrados"
          icon="Usuarios"
        />
        <Stat
          label="Club Vicky (clientes)"
          value={users.filter((u) => u.rol === "cliente").length}
          note="Tu comunidad"
          icon="leaf"
        />
        <Stat
          label="Administración"
          value={users.filter((u) => u.rol === "admin").length}
          note="Accesos administrativos"
          icon="user"
        />
      </div>
      <div className="filter-bar">
        <Search
          query={query}
          onChange={search}
          placeholder="Buscar por nombre o correo…"
        />
        {tabs([
          ["Todos"],
          ["cliente", "Clientes"],
          ["admin", "Administradores"],
          ["almacenista", "Almacenistas"],
        ])}
      </div>
      <div className={`detail-grid ${selected ? "" : "no-detail"}`}>
        <section className="panel table-panel">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Miembro</th>
                  <th>Correo electrónico</th>
                  <th>Rol asignado</th>
                  <th>Estado</th>
                  <th>Acceso</th>
                </tr>
              </thead>
              <tbody>
                {paginate(visibleUsers).map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="product-cell">
                        <span className="initials">
                          {u.nombre.slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          {u.nombre}
                          <small>Desde {date(u.creado_en)}</small>
                        </div>
                      </div>
                    </td>
                    <td>{u.correo}</td>
                    <td>
                      <Badge tone={u.rol === "admin" ? "" : "neutral"}>
                        {u.rol === "admin" ? "Administrador" : u.rol === "almacenista" ? "Almacenista" : "Cliente"}
                      </Badge>
                    </td>
                    <td>{u.activo ? "Activo" : "Desactivado"}</td>
                    <td>
                      <button
                        className="icon-button"
                        aria-label={`Gestionar a ${u.nombre}`}
                        onClick={() => setSelected(u)}
                      >
                        <Icon name="edit" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!visibleUsers.length && <Empty />}
          </div>
          {pagination(visibleUsers)}
        </section>
        {selected && (
          <section className="panel detail-panel">
            <PanelTitle eyebrow="FICHA DE ACCESO" title={selected.nombre}>
              <button
                className="icon-button"
                aria-label="Cerrar ficha"
                onClick={() => setSelected(null)}
              >
                <Icon name="close" />
              </button>
            </PanelTitle>
            <p className="subtle">{selected.correo}</p>
            <form
              key={selected.id}
              onSubmit={async (e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                const payload = {
                  rol: f.get("rol"),
                  activo: f.get("activo") === "on",
                };
                if (
                  await mutate(
                    `/users/${selected.id}`,
                    "PATCH",
                    payload,
                    (d) => ({
                      ...d,
                      users: d.users.map((u) =>
                        u.id === selected.id
                          ? {
                              ...u,
                              ...payload,
                            }
                          : u,
                      ),
                    }),
                  )
                )
                  setSelected(null);
              }}
            >
              <label>
                Rol del sistema
                <select name="rol" defaultValue={selected.rol}>
                  <option value="cliente">Cliente</option>
                  <option value="admin">Administrador</option>
                  <option value="almacenista">Almacenista</option>
                </select>
              </label>
              <div className="order-box">
                Los administradores pueden modificar productos, stock, pedidos y
                accesos de otros usuarios.
              </div>
              <label className="checkbox">
                <input
                  type="checkbox"
                  name="activo"
                  defaultChecked={selected.activo}
                />
                Cuenta activa
              </label>
              <button
                className="primary full"
                disabled={busy || selected.id === user.id}
              >
                Guardar acceso
              </button>
              {selected.id === user.id && (
                <small>No puedes cambiar tu propio acceso.</small>
              )}
            </form>
          </section>
        )}
      </div>
    </>
  );
}
