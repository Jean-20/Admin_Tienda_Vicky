export const money = (n) =>
  new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(Number(n || 0));
export const date = (d) =>
  new Date(d).toLocaleDateString("es-PE", {
    timeZone: "America/Lima",
    day: "2-digit",
    month: "short",
  });
export const today = () =>
  new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Lima",
  });
export const photo = (url) =>
  url?.startsWith("photo-")
    ? `https://images.unsplash.com/${url}?auto=format&fit=crop&w=400&q=80`
    : url;
