import { useRef, useEffect } from "react";
import { Icon } from "./Icon.jsx";

export function Modal({ title, eyebrow, children, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="modal-head">
        <div className="eyebrow">
          {eyebrow}
          <h2>{title}</h2>
        </div>
        <button className="icon-button" onClick={close} aria-label="Cerrar">
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
