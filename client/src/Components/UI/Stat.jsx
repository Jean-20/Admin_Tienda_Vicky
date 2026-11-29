import { Icon } from "./Icon.jsx";

export function Stat({ label, value, note, icon, danger }) {
  return (
    <article className={`stat ${danger ? "danger" : ""}`}>
      <div className="stat-head">
        <span className="eyebrow">{label}</span>
        <span className="icon-tile">
          <Icon name={icon} />
        </span>
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}
