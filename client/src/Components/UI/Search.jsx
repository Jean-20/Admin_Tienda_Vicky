import { Icon } from "./Icon.jsx";

export function Search({ query, onChange, placeholder }) {
  return (
    <div className="search-box">
      <Icon name="search" />
      <input
        aria-label="Buscar registros"
        value={query}
        placeholder={placeholder || "Buscar por nombre, SKU o etiqueta…"}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
