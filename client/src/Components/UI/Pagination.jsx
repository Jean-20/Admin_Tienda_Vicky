export function Pagination({ total, page, setPage }) {
  const count = Math.max(1, Math.ceil(total / 8));
  return (
    <div className="pagination">
      <span>{total} registros</span>
      <div>
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Anterior
        </button>
        <span>
          Página {page} de {count}
        </span>
        <button disabled={page >= count} onClick={() => setPage((p) => p + 1)}>
          Siguiente
        </button>
      </div>
    </div>
  );
}
