import { useState, useRef, useEffect } from "react";
import { api } from "../Services/api.js";
import { today } from "../Utils/format.js";
import { Pagination } from "../Components/UI/Pagination.jsx";
import { Tabs } from "../Components/UI/Tabs.jsx";
import { download } from "../Utils/exportCsv.js";
import { titles } from "../Constants/navigation.js";
import { useClock } from "./useClock.js";

const EMPTY_DATA = {
  products: [],
  orders: [],
  users: [],
  sales: [],
  ranking: [],
  categories: [],
};
export function useAdminState() {
  const now = useClock();
  const [user, setUser] = useState(null),
    [data, setData] = useState(null),
    [demo, setDemo] = useState(false);
  const [section, setSection] = useState("Dashboard"),
    [query, setQuery] = useState(""),
    [filter, setFilter] = useState("Todos"),
    [category, setCategory] = useState("Todas"),
    [page, setPage] = useState(1);
  const [error, setError] = useState(""),
    [toast, setToast] = useState(""),
    [busy, setBusy] = useState(false),
    [initializing, setInitializing] = useState(true);
  const [editor, setEditor] = useState(null),
    [selected, setSelected] = useState(null),
    [stockEdit, setStockEdit] = useState(null),
    [period, setPeriod] = useState("Este mes"),
    [mobile, setMobile] = useState(false);
  const [variantProduct, setVariantProduct] = useState(null);
  const searchRef = useRef(null);
  useEffect(() => {
    api("/me")
      .then(async (u) => {
        const d = await api("/data");
        setUser(u);
        setSection(u.rol === "almacenista" ? "Inventario" : "Dashboard");
        setData(d);
      })
      .catch(() => {})
      .finally(() => setInitializing(false));
  }, []);
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(""), 4500);
      return () => clearTimeout(timer);
    }
  }, [toast]);
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  useEffect(() => {
    if (!user || demo) return;
    let active = true;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        api("/data").then((next) => { if (active) setData(next); }).catch(() => {});
      }
    }, 30000);
    return () => { active = false; clearInterval(timer); };
  }, [user, demo]);
  function go(name) {
    setSection(user?.rol === "almacenista" ? "Inventario" : name);
    setQuery("");
    setFilter("Todos");
    setCategory("Todas");
    setPage(1);
    setSelected(null);
    setMobile(false);
    setError("");
  }
  function search(value) {
    setQuery(value);
    setPage(1);
  }
  function changeFilter(value) {
    setFilter(value);
    setPage(1);
  }
  async function reload() {
    setData(await api("/data"));
  }
  async function mutate(path, method, payload, localChange) {
    setBusy(true);
    setError("");
    try {
      if (demo) setData((d) => (localChange ? localChange(d) : d));
      else {
        await api(path, method, payload);
        await reload();
      }
      setToast(
        demo
          ? "Cambio de demostración. No se modificó Neon."
          : "Cambios guardados en Tienda Vicky.",
      );
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function login(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const u = await api("/login", "POST", Object.fromEntries(form));
      const d = await api("/data");
      setUser(u);
        setSection(u.rol === "almacenista" ? "Inventario" : "Dashboard");
      setData(d);
      setDemo(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    if (!demo) {
      try {
        await api("/logout", "POST");
      } catch (e) {
        setError(e.message);
        return;
      }
    }
    setUser(null);
    setData(null);
    setDemo(false);
    go("Dashboard");
  }
  const snapshot = data || EMPTY_DATA;
  const { products, orders, users } = snapshot;
  const inventory = products.flatMap((p) =>
      p.variantes.map((v) => ({
        ...v,
        producto: p,
      })),
    ),
    lowStock = inventory.filter((v) => v.stock <= v.stock_minimo);
  const start =
    period === "Hoy"
      ? today()
      : period === "Esta semana"
        ? new Date(now - 6 * 86400000).toLocaleDateString("en-CA", {
            timeZone: "America/Lima",
          })
        : period === "Este mes"
          ? today().slice(0, 7) + "-01"
          : "0000-01-01";
  const sales = snapshot.sales.filter((s) => s.fecha >= start),
    totalSales = sales.reduce((s, v) => s + Number(v.total), 0),
    soldOrders = sales.reduce((s, v) => s + Number(v.pedidos), 0);
  const matches = (...values) =>
    values.join(" ").toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const visibleProducts = products.filter(
    (p) =>
      matches(p.nombre, p.id, p.categoria) &&
      (filter === "Todos" || p.genero === filter) &&
      (category === "Todas" || p.categoria === category),
  );
  const visibleOrders = orders.filter(
    (p) =>
      matches(p.id, p.cliente, p.correo) &&
      (filter === "Todos" || p.estado === filter),
  );
  const visibleUsers = users.filter(
    (u) =>
      matches(u.nombre, u.correo) && (filter === "Todos" || u.rol === filter),
  );
  const visibleInventory = inventory.filter(
    (v) =>
      matches(v.sku, v.producto.nombre, v.color, v.talla) &&
      (category === "Todas" || v.producto.categoria === category) &&
      (filter === "Todos" ||
        (filter === "Agotado"
          ? v.stock === 0
          : filter === "Stock bajo"
            ? v.stock > 0 && v.stock <= v.stock_minimo
            : v.stock > v.stock_minimo)),
  );
  const paginate = (rows) => rows.slice((page - 1) * 8, page * 8);
  const pagination = (rows) => (
    <Pagination total={rows.length} page={page} setPage={setPage} />
  );
  const tabs = (items) => (
    <Tabs items={items} filter={filter} onChange={changeFilter} />
  );
  const categories = (
    <select
      aria-label="Filtrar categoría"
      value={category}
      onChange={(e) => {
        setCategory(e.target.value);
        setPage(1);
      }}
    >
      <option>Todas</option>
      {snapshot.categories.map((c) => (
        <option key={c.id}>{c.nombre}</option>
      ))}
    </select>
  );
  const openOrder = (o) => {
    go("Pedidos");
    setSelected(o);
  };
  function exportCurrent() {
    const rows =
      section === "Productos"
        ? visibleProducts
        : section === "Inventario"
          ? visibleInventory.map(({ producto, ...v }) => ({
              producto: producto.nombre,
              ...v,
            }))
          : section === "Usuarios"
            ? visibleUsers
            : section === "Pedidos"
              ? visibleOrders
              : sales;
    download(rows, `vicky-${section.toLowerCase()}-${today()}`);
    setToast("Archivo CSV descargado.");
  }
  const title = titles[section];
  const periods = ["Hoy", "Esta semana", "Este mes", "Todo"];
  return {
    user,
    setUser,
    data,
    setData,
    demo,
    setDemo,
    section,
    setSection,
    query,
    setQuery,
    filter,
    setFilter,
    category,
    setCategory,
    page,
    setPage,
    error,
    setError,
    toast,
    setToast,
    busy,
    setBusy,
    initializing,
    setInitializing,
    editor,
    setEditor,
    selected,
    setSelected,
    stockEdit,
    setStockEdit,
    period,
    setPeriod,
    mobile,
    setMobile,
    variantProduct,
    setVariantProduct,
    searchRef,
    go,
    search,
    changeFilter,
    reload,
    mutate,
    login,
    logout,
    products,
    orders,
    users,
    inventory,
    lowStock,
    start,
    sales,
    totalSales,
    soldOrders,
    matches,
    visibleProducts,
    visibleOrders,
    visibleUsers,
    visibleInventory,
    paginate,
    pagination,
    tabs,
    categories,
    openOrder,
    exportCurrent,
    title,
    periods,
  };
}
