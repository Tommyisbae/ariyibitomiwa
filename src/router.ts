import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

// A tiny client-side router. Moving between the homepage and case studies
// no longer reloads the page, so things like the music keep playing.

type NavType = "push" | "pop" | "initial";
let lastNav: NavType = "initial";
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

function onPopState() {
  lastNav = "pop";
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (listeners.size === 1) window.addEventListener("popstate", onPopState);
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0) window.removeEventListener("popstate", onPopState);
  };
}

const getPath = () => window.location.pathname;

export function usePath() {
  return useSyncExternalStore(subscribe, getPath);
}

export function navigate(to: string) {
  const url = new URL(to, window.location.href);
  if (url.pathname === window.location.pathname && url.search === window.location.search) {
    if (url.hash) window.location.hash = url.hash;
    return;
  }
  // Remember where we were, so Back returns to the same spot.
  window.history.replaceState({ ...window.history.state, scrollY: window.scrollY }, "");
  window.history.pushState({ scrollY: 0 }, "", url.pathname + url.search + url.hash);
  lastNav = "push";
  emit();
}

const isInternalRoute = (path: string) => path === "/" || path.startsWith("/work/");

// Turns ordinary <a href="/work/..."> clicks into client-side navigation.
export function useLinkInterception() {
  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || !isInternalRoute(url.pathname)) return;
      e.preventDefault();
      navigate(url.pathname + url.search + url.hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}

// After each route change: new pages start at the top; Back and Forward
// return to where you were.
export function useScrollOnRouteChange(path: string) {
  useLayoutEffect(() => {
    if (lastNav === "initial") return;
    const y = lastNav === "pop" ? Number(window.history.state?.scrollY ?? 0) : 0;
    window.scrollTo({ top: y, left: 0, behavior: "instant" });
    // Images above the fold can shift the page slightly; settle once more.
    const id = requestAnimationFrame(() => {
      if (lastNav === "pop") window.scrollTo({ top: y, left: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(id);
  }, [path]);
}
