const paths = {
  Dashboard: "M3 3h7v18H3z M14 3h7v7h-7z M14 14h7v7h-7z",
  Productos: "m8 3-5 3-2 5 5 2v8h12v-8l5-2-2-5-5-3c0 4-8 4-8 0Z",
  Pedidos: "M4 4h16v4H4z M6 8v13h12V8 M10 12h4",
  Usuarios:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-3.8",
  Inventario: "m3 10 9-7 9 7v11H3Z M8 21V11h8v10 M10 15h4",
  Reportes: "M3 3v18h18 M7 16v-4 M12 16V8 M17 16V5",
  Configuración: "M3 6h18 M3 12h18 M3 18h18 M8 3v6 M16 9v6 M10 15v6",
  search: "m21 21-5-5 M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4",
  download: "M12 3v12 m-4-4 4 4 4-4 M5 15v6h14v-6",
  plus: "M12 5v14 M5 12h14",
  close: "m6 6 12 12 M18 6 6 18",
  edit: "m16 3 5 5-12 12-6 1 1-6Z M14 5l5 5",
  exit: "M9 3H3v18h6 M9 12h12 m-4-4 4 4-4 4",
  calendar: "M4 5h16v16H4z M8 2v6 M16 2v6 M4 11h16",
  alert: "m12 3 10 18H2Z M12 9v5 M12 17v1",
  check: "m5 12 4 4L19 6",
  link: "M14 3h7v7 M21 3 10 14 M10 3H3v18h18v-7",
  wallet: "M3 5h18v15H3z M15 10h6v5h-6z",
  refresh: "M20 4v6h-6 M4 20v-6h6 M5 8a8 8 0 0 1 14-3 M19 16a8 8 0 0 1-14 3",
  leaf: "M20 3c0 14-4 18-11 15S3 7 20 3Z M4 21 15 10",
  user: "M20 21v-2a7 7 0 0 0-14 0v2 M13 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
};
export function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name] || paths.Dashboard} />
    </svg>
  );
}
