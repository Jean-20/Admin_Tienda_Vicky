export function Tabs({ items, filter, onChange }) {
  return (
    <div className="tabs">
      {items.map(([value, label]) => (
        <button
          key={value}
          className={filter === value ? "active" : ""}
          onClick={() => onChange(value)}
        >
          {label || value}
        </button>
      ))}
    </div>
  );
}
