import LoginPage from "./Pages/Auth/LoginPage";
import Sidebar from "./Components/Layout/Sidebar";
import Header from "./Components/Layout/Header";
import DemoBanner from "./Components/Layout/DemoBanner";
import DashboardPage from "./Pages/Dashboard/DashboardPage";
import SettingsPage from "./Pages/Settings/SettingsPage";
import ProductsPage from "./Pages/Products/ProductsPage";
import PageHeading from "./Components/Layout/PageHeading";
import InventoryPage from "./Pages/Inventory/InventoryPage";
import OrdersPage from "./Pages/Orders/OrdersPage";
import UsersPage from "./Pages/Users/UsersPage";
import ReportsPage from "./Pages/Reports/ReportsPage";
import ProductEditor from "./Components/Forms/ProductEditor";
import StockEditor from "./Components/Forms/StockEditor";
import VariantEditor from "./Components/Forms/VariantEditor";
import "./Styles/admin.css";
import { useAdmin } from "./Hooks/useAdmin.js";
import { Loading } from "./Components/UI/Loading.jsx";
import { Icon } from "./Components/UI/Icon.jsx";

export default function App() {
  const {
    user,
    data,
    initializing,
    section,
    demo,
    editor,
    stockEdit,
    variantProduct,
    toast,
    error,
    setError,
  } = useAdmin();
  if (initializing) return <Loading />;
  if (!user || !data) return <LoginPage />;
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="workspace">
        <Header />
        {demo && <DemoBanner />}
        <main>
          <PageHeading />
          {error && (
            <div className="error" role="alert">
              {error}
              <button onClick={() => setError("")} aria-label="Cerrar error">
                ×
              </button>
            </div>
          )}

          {section === "Dashboard" && <DashboardPage />}

          {section === "Productos" && <ProductsPage />}

          {section === "Inventario" && <InventoryPage />}

          {section === "Pedidos" && <OrdersPage />}

          {section === "Usuarios" && <UsersPage />}

          {section === "Reportes" && <ReportsPage />}

          {section === "Configuración" && <SettingsPage />}
          <footer className="page-footer">
            <span>VICKY · ADMINISTRACIÓN</span>
            <span>El cuidado está en los detalles.</span>
          </footer>
        </main>
      </div>

      {editor && <ProductEditor />}
      {stockEdit && <StockEditor />}
      {variantProduct && <VariantEditor />}
      {toast && (
        <div className="toast" role="status">
          <Icon name="check" />
          {toast}
        </div>
      )}
    </div>
  );
}
