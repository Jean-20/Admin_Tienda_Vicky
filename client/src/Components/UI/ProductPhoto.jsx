import { photo } from "../../Utils/format.js";

export function ProductPhoto({ product }) {
  return (
    <img
      className="product-photo"
      src={photo(product.imagen_url)}
      alt={product.nombre}
      onError={(e) => {
        e.currentTarget.style.visibility = "hidden";
      }}
    />
  );
}
