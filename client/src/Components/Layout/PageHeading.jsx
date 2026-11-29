import { useAdmin } from "../../Hooks/useAdmin";
import { Icon } from "../UI/Icon";
import { date } from "../../Utils/format";

export default function PageHeading() {
  const { title, section, exportCurrent, setEditor, data } = useAdmin();
  function newProduct() {
    setEditor({
      nombre: "",
      descripcion: "",
      id_categoria: data.categories[0]?.id,
      precio: "",
      imagen_url: "",
      material: "",
      genero: "Mujer",
      ajuste: "Relajada",
      activo: false,
      etiqueta: "",
    });
  }
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{title[0]}</div>
        <h1>{title[1]}</h1>
        <p>{title[2]}</p>
      </div>
      <div className="heading-actions">
        {section === "Dashboard" && (
          <span className="date-chip">
            <Icon name="calendar" />
            {date(new Date())}
          </span>
        )}
        {section !== "Configuración" && (
          <button onClick={exportCurrent}>
            <Icon name="download" />
            Exportar {section === "Productos" ? "catálogo" : "reporte"}
          </button>
        )}
        {section === "Productos" && (
          <button className="primary" onClick={newProduct}>
            <Icon name="plus" />
            Nuevo producto
          </button>
        )}
      </div>
    </div>
  );
}
