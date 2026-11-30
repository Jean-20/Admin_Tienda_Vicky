import { useAdmin } from "../../Hooks/useAdmin.js";
import { Icon } from "../../Components/UI/Icon.jsx";
import { demoData } from "../../Data/demo.js";

export default function LoginPage() {
  const { login, error, busy, setData, setUser, setDemo, setError } =
    useAdmin();
  return (
    <div className="login-layout">
      <div className="login-story">
        <a className="wordmark" href="#">
          vicky<span>EST. 2026</span>
        </a>
        <div>
          <div className="eyebrow">EL OTRO LADO DE TU BOUTIQUE</div>
          <h1>
            Cada detalle,
            <br />
            en tus manos.
          </h1>
          <p>
            Un espacio para cuidar tu colección,
            <br />
            acompañar cada pedido y hacer crecer tu tienda.
          </p>
          <div className="login-decoration">
            <Icon name="leaf" size={120} />
          </div>
        </div>
        <small>TIENDA VICKY · ADMINISTRACIÓN</small>
      </div>
      <div className="login-form">
        <div className="eyebrow">BIENVENIDA A TU ESPACIO</div>
        <h2>Todo empieza aquí.</h2>
        <p>Ingresa con tu cuenta de administrador o almacenista de Tienda Vicky.</p>
        <form onSubmit={login}>
          <label>
            Correo electrónico
            <input
              type="email"
              name="email"
              autoComplete="username"
              required
              placeholder="tu@correo.com"
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              placeholder="Tu contraseña"
            />
          </label>
          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}
          <button className="primary full" disabled={busy}>
            {busy ? "Conectando…" : "Entrar al panel"}
            <Icon name="exit" />
          </button>
        </form>
        <div className="login-divider">O EXPLORA EL DISEÑO</div>
        <button
          className="full"
          onClick={() => {
            setData(demoData());
            setUser({
              nombre: "Vista de demostración",
              correo: "Sin conexión a datos reales",
            });
            setDemo(true);
            setError("");
          }}
        >
          Ver demostración interactiva
        </button>
        <small className="login-note">
          <Icon name="check" size={14} /> Acceso privado · Conectado a la misma
          tienda
        </small>
      </div>
    </div>
  );
}
