import { useAdmin } from "../../Hooks/useAdmin.js";
import { PanelTitle } from "../../Components/UI/PanelTitle.jsx";
import { Badge } from "../../Components/UI/Badge.jsx";
import { Icon } from "../../Components/UI/Icon.jsx";

export default function SettingsPage() {
  const { user, logout, busy, demo, setBusy, reload, setToast, setError } =
    useAdmin();
  return (
    <div className="settings-grid">
      <section className="panel">
        <PanelTitle eyebrow="IDENTIDAD" title="Tu cuenta" />
        <label>
          Nombre
          <input value={user.nombre} readOnly />
        </label>
        <label>
          Correo
          <input value={user.correo} readOnly />
        </label>
        <Badge>Administrador</Badge>
        <p className="subtle">
          El acceso utiliza tu cuenta y contraseña de Tienda Vicky.
        </p>
        <button onClick={logout}>
          <Icon name="exit" />
          Cerrar sesión
        </button>
      </section>
      <section className="panel">
        <PanelTitle eyebrow="CONEXIÓN" title="Una tienda, una base de datos" />
        <div className="connection-row">
          <span>Frontend</span>
          <strong>React</strong>
        </div>
        <div className="connection-row">
          <span>Backend</span>
          <strong>Python · FastAPI</strong>
        </div>
        <div className="connection-row">
          <span>Base de datos</span>
          <strong>Neon · tienda_vicky</strong>
        </div>
        <div className="connection-row">
          <span>Moneda / zona horaria</span>
          <strong>PEN · America/Lima</strong>
        </div>
        <p className="subtle">
          Los cambios de productos y existencias se reflejan en el catálogo de
          la tienda.
        </p>
        <button
          disabled={busy || demo}
          onClick={async () => {
            setBusy(true);
            try {
              await reload();
              setToast("Conexión verificada. Datos actualizados.");
            } catch (e) {
              setError(e.message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <Icon name="refresh" />
          Comprobar conexión
        </button>
      </section>
    </div>
  );
}
