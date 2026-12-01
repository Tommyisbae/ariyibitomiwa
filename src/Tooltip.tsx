import {
  AnimatePresence,
  m as motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type MotionStyle,
} from "motion/react";
import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { EASE_OUT } from "./motionTokens";
import "./Tooltip.css";

type Side = "top" | "bottom";

type TooltipProps = {
  content: ReactNode;
  children: ReactElement<Record<string, unknown>>;
  side?: Side;
  /** Delay before the first tooltip opens, in ms. Later ones open instantly. */
  delay?: number;
  /** Gap between trigger and tooltip, in px. */
  offset?: number;
  /** Minimum distance from the viewport edges, in px. */
  margin?: number;
  maxWidth?: number;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
};

// Shared across tooltips: once one has been open, moving to another
// shows it straight away instead of waiting the full delay again.
let lastClosedAt = 0;
const WARM_WINDOW = 400;

export default function Tooltip({
  content,
  children,
  side = "bottom",
  delay = 350,
  offset = 8,
  margin = 12,
  maxWidth = 260,
  disabled = false,
  className = "",
  style,
}: TooltipProps) {
  const id = useId();
  const reduced = useReducedMotion();
  const triggerRef = useRef<HTMLElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const openTimer = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const [placement, setPlacement] = useState<{ x: number; y: number; side: Side } | null>(null);

  // Pointer velocity gives the tooltip a slight physical lean as you move.
  const pointerX = useMotionValue(0);
  const velocity = useVelocity(pointerX);
  const smooth = useSpring(velocity, { stiffness: 300, damping: 30 });
  const lean = useTransform(smooth, [-1500, 0, 1500], [-1.5, 0, 1.5], { clamp: true });

  const clearTimer = () => {
    if (openTimer.current !== null) window.clearTimeout(openTimer.current);
    openTimer.current = null;
  };

  const show = useCallback(() => {
    if (disabled) return;
    clearTimer();
    const warm = Date.now() - lastClosedAt < WARM_WINDOW;
    const reveal = () => {
      openRef.current = true;
      setOpen(true);
    };
    if (warm) reveal();
    else openTimer.current = window.setTimeout(reveal, delay);
  }, [delay, disabled]);

  const hide = useCallback(() => {
    clearTimer();
    // Recorded straight away, not on render, so a neighbouring tooltip
    // entered in the same moment sees that one was just open.
    if (openRef.current) lastClosedAt = Date.now();
    openRef.current = false;
    setOpen(false);
  }, []);

  // Measure and place the tooltip, flipping sides and clamping to the viewport.
  const place = useCallback(() => {
    const trigger = triggerRef.current;
    const tip = tipRef.current;
    if (!trigger || !tip) return;
    const t = trigger.getBoundingClientRect();
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    let s: Side = side;
    if (s === "bottom" && t.bottom + offset + h > window.innerHeight - margin) s = "top";
    if (s === "top" && t.top - offset - h < margin) s = "bottom";
    const centre = t.left + t.width / 2;
    const x = Math.min(Math.max(centre - w / 2, margin), window.innerWidth - w - margin);
    const y = s === "bottom" ? t.bottom + offset : t.top - offset - h;
    setPlacement({ x, y, side: s });
  }, [margin, offset, side]);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    const ro = new ResizeObserver(place);
    if (tipRef.current) ro.observe(tipRef.current);
    window.addEventListener("scroll", place, { passive: true, capture: true });
    window.addEventListener("resize", place);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    window.addEventListener("keydown", onKey);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, place, hide]);

  useEffect(() => clearTimer, []);
  useEffect(() => {
    if (disabled) hide();
  }, [disabled, hide]);

  const childProps = children.props as Record<string, (e: unknown) => void>;
  const trigger = cloneElement(children, {
    ref: (node: HTMLElement | null) => {
      triggerRef.current = node;
    },
    "aria-describedby": open ? id : undefined,
    onPointerEnter: (e: PointerEvent) => {
      childProps.onPointerEnter?.(e);
      if (e.pointerType !== "touch") show();
    },
    onPointerMove: (e: PointerEvent) => {
      childProps.onPointerMove?.(e);
      pointerX.set(e.clientX);
    },
    onPointerLeave: (e: PointerEvent) => {
      childProps.onPointerLeave?.(e);
      hide();
    },
    onFocus: (e: FocusEvent) => {
      childProps.onFocus?.(e);
      show();
    },
    onBlur: (e: FocusEvent) => {
      childProps.onBlur?.(e);
      hide();
    },
    onPointerDown: (e: PointerEvent) => {
      childProps.onPointerDown?.(e);
      hide();
    },
  });

  const enterY = placement?.side === "top" ? 4 : -4;

  return (
    <>
      {trigger}
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              key="tip"
              ref={tipRef}
              id={id}
              role="tooltip"
              data-side={placement?.side ?? side}
              data-open=""
              className={`ui-tooltip ${className}`}
              style={
                {
                  ...style,
                  "--tooltip-max-width": `${maxWidth}px`,
                  left: placement?.x ?? -9999,
                  top: placement?.y ?? -9999,
                  rotate: reduced ? 0 : lean,
                  transformOrigin: placement?.side === "top" ? "50% 100%" : "50% 0%",
                } as MotionStyle
              }
              initial={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.96, y: enterY, filter: "blur(3px)" }
              }
              animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={
                reduced
                  ? { opacity: 0, transition: { duration: 0.1 } }
                  : {
                      opacity: 0,
                      scale: 0.97,
                      filter: "blur(2px)",
                      transition: { duration: 0.12, ease: EASE_OUT },
                    }
              }
              transition={{ duration: 0.2, ease: EASE_OUT }}
            >
              {content}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
