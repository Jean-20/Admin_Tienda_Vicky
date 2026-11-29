import { useAdmin } from "../../Hooks/useAdmin.js";

export default function DemoBanner() {
  const { logout } = useAdmin();
  return (
    <div className="demo-banner">
      <span>VISTA DE DEMOSTRACIÓN · Los datos y cambios son ilustrativos.</span>
      <button onClick={logout}>Conectar mi cuenta</button>
    </div>
  );
}
