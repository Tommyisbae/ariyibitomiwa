import { X } from "lucide-react";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import "./Lightbox.css";

type LightboxProps = {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
};

// Stays mounted so it can animate out; closed layers are inert and hidden
// from assistive tech. Escape closes it and focus returns to the opener.
export default function Lightbox({
  open,
  onClose,
  label,
  children,
  className = "",
  style,
}: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        // Only one control inside, so keep focus on it.
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      (opener.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  return (
    <div
      className={`ui-lightbox ${className}`}
      style={style}
      data-open={open ? "" : undefined}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      aria-hidden={!open}
      inert={!open}
      onClick={onClose}
    >
      <div className="ui-lightbox-body" onClick={(e) => e.stopPropagation()}>
        <button
          ref={closeRef}
          type="button"
          className="ui-lightbox-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X aria-hidden="true" />
        </button>
        {children}
      </div>
    </div>
  );
}
