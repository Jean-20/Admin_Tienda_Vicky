import { Empty } from "../UI/Empty.jsx";
import { date, money } from "../../Utils/format.js";

export function Chart({ sales }) {
  if (!sales.length)
    return <Empty>Aún no hay ventas confirmadas en este período.</Empty>;
  const max = Math.max(...sales.map((s) => Number(s.total)), 1),
    points = sales.map((s, i) => [
      45 + (i * 590) / Math.max(sales.length - 1, 1),
      190 - (Number(s.total) / max) * 150,
    ]),
    line = points.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  return (
    <div className="chart">
      <svg
        viewBox="0 0 670 235"
        role="img"
        aria-label="Ventas confirmadas por fecha en soles"
      >
        <defs>
          <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6e8b78" stopOpacity=".3" />
            <stop offset="100%" stopColor="#6e8b78" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[40, 90, 140, 190].map((y, i) => (
          <g key={y}>
            <line
              x1="45"
              x2="635"
              y1={y}
              y2={y}
              stroke="#e9e9e3"
              strokeDasharray="3 5"
            />
            <text x="0" y={y + 4}>
              {Math.round(max * (1 - i / 3))}
            </text>
          </g>
        ))}
        <path
          d={`${line} L${points.at(-1)[0]},190 L45,190Z`}
          fill="url(#area)"
        />
        <path
          d={line}
          fill="none"
          stroke="#294537"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {points.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3" fill="#fff" stroke="#294537">
            <title>
              {date(sales[i].fecha + "T12:00:00Z")}: {money(sales[i].total)}
            </title>
          </circle>
        ))}
        {sales
          .filter(
            (_, i) =>
              i === 0 ||
              i === sales.length - 1 ||
              i === Math.floor(sales.length / 2),
          )
          .map((s) => (
            <text
              key={s.fecha}
              x={points[sales.indexOf(s)][0]}
              y="225"
              textAnchor="middle"
            >
              {date(s.fecha + "T12:00:00Z")}
            </text>
          ))}
      </svg>
    </div>
  );
}
