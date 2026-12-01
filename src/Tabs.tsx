import {
  useCallback,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import "./Tabs.css";

type TabsProps<T extends string> = {
  tabs: readonly T[];
  value: T;
  onChange: (tab: T) => void;
  /** Prefix for tab and panel ids, so panels can point back at their tab. */
  idPrefix?: string;
  label?: string;
  className?: string;
  style?: CSSProperties;
};

export const tabId = (prefix: string, tab: string) => `${prefix}-tab-${tab.toLowerCase()}`;
export const panelId = (prefix: string, tab: string) => `${prefix}-panel-${tab.toLowerCase()}`;

// A segmented tab bar. The highlight is one element that glides between
// tabs; its position is measured, written to CSS variables, and animated by
// CSS, so there is no JavaScript work on each frame and no motion library
// in the first page load.
export default function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  idPrefix = "tabs",
  label = "Sections",
  className = "",
  style,
}: TabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<T, HTMLButtonElement>());
  const measured = useRef(false);

  const measure = useCallback(() => {
    const list = listRef.current;
    const active = buttons.current.get(value);
    if (!list || !active) return;
    list.style.setProperty("--tabs-x", `${active.offsetLeft}px`);
    list.style.setProperty("--tabs-w", `${active.offsetWidth}px`);
    if (!measured.current) {
      measured.current = true;
      // Let the first position render without gliding in from zero.
      requestAnimationFrame(() => list.setAttribute("data-ready", ""));
    }
  }, [value]);

  useLayoutEffect(() => {
    measure();
    const list = listRef.current;
    if (!list) return;
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    buttons.current.forEach((b) => ro.observe(b));
    return () => ro.disconnect();
  }, [measure]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.indexOf(value);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(tabs[next]);
    buttons.current.get(tabs[next])?.focus();
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      className={`ui-tabs ${className}`}
      style={style}
      onKeyDown={onKeyDown}
    >
      <span className="ui-tabs-highlight" aria-hidden="true" />
      {tabs.map((tab) => {
        const selected = tab === value;
        return (
          <button
            key={tab}
            ref={(el) => {
              if (el) buttons.current.set(tab, el);
              else buttons.current.delete(tab);
            }}
            type="button"
            role="tab"
            id={tabId(idPrefix, tab)}
            aria-selected={selected}
            aria-controls={panelId(idPrefix, tab)}
            tabIndex={selected ? 0 : -1}
            data-active={selected ? "" : undefined}
            className="ui-tab"
            onClick={() => onChange(tab)}
          >
            {/* The bold copy reserves width so the label never shifts. */}
            <span className="ui-tab-label" data-weight="bold" aria-hidden="true">
              {tab}
            </span>
            <span className="ui-tab-label">{tab}</span>
          </button>
        );
      })}
    </div>
  );
}
