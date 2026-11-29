export async function api(path, method = "GET", data) {
  let response;
  try {
    response = await fetch("/api" + path, {
      method,
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      ...(data !== undefined && {
        body: JSON.stringify(data),
      }),
    });
  } catch {
    throw new Error(
      "No se pudo contactar al backend. Comprueba que esté iniciado.",
    );
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(
      typeof body.detail === "string"
        ? body.detail
        : "No se pudo completar la operación. Revisa los datos.",
    );
  return body;
}
