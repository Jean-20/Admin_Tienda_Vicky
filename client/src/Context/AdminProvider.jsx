import { AdminContext } from "./AdminContext";
import { useAdminState } from "../Hooks/useAdminState";

export default function AdminProvider({ children }) {
  const admin = useAdminState();
  return (
    <AdminContext.Provider value={admin}>{children}</AdminContext.Provider>
  );
}
