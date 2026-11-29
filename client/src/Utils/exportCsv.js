export function download(rows, name) {
  const keys = Object.keys(
    rows[0] || {
      mensaje: "",
    },
  );
  const escape = (value) =>
    '"' +
    String(value ?? "")
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  const csv = [
    keys,
    ...rows.map((r) =>
      keys.map((k) => (typeof r[k] === "object" ? JSON.stringify(r[k]) : r[k])),
    ),
  ]
    .map((r) => r.map(escape).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".csv";
  a.click();
  URL.revokeObjectURL(url);
}
