import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./Styles/global.css";
import AdminProvider from "./Context/AdminProvider";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AdminProvider>
      <App />
    </AdminProvider>
  </StrictMode>,
);
