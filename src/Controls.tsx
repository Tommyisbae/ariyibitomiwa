import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m as motion,
  useReducedMotion,
} from "motion/react";
import { Moon, Music2, Sun, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { AmbientPiano } from "./ambient";
import { EASE_IN_OUT, SPRING_SETTLE, swap } from "./motionTokens";
import Tooltip from "./Tooltip";
import "./Controls.css";

type ViewTransitionDoc = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

/* ------------------------------------------------------------------ */
/* Theme                                                               */
/* ------------------------------------------------------------------ */

function useTheme() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );

  const toggle = () => {
    const next = !dark;
    const root = document.documentElement;
    const apply = () => {
      root.classList.toggle("dark", next);
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", next ? "#0e0e10" : "#ffffff");
      flushSync(() => setDark(next));
    };
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* private mode: the theme just won't persist */
    }

    const doc = document as ViewTransitionDoc;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (doc.startViewTransition && !reduced) {
      // Cross-fades the whole page, text and images included, in one step.
      root.classList.add("theme-fade");
      doc
        .startViewTransition(apply)
        .finished.finally(() => root.classList.remove("theme-fade"));
      return;
    }
    root.classList.add("theme-transition");
    apply();
    window.setTimeout(() => root.classList.remove("theme-transition"), 600);
  };

  return { dark, toggle };
}

export function ThemeToggle() {
  const { dark, toggle } = useTheme();
  const reduced = useReducedMotion();
  const s = swap(reduced);

  return (
    <Tooltip content={dark ? "Switch to light mode" : "Switch to dark mode"}>
      <motion.button
        type="button"
        onClick={toggle}
        role="switch"
        aria-checked={dark}
        aria-label="Dark mode"
        data-state={dark ? "dark" : "light"}
        className="ctl ctl-switch"
        whileTap={reduced ? undefined : { scale: 0.96 }}
        transition={SPRING_SETTLE}
      >
        <motion.span
          className="ctl-switch-knob"
          initial={false}
          animate={{ x: dark ? 24 : 0 }}
          transition={reduced ? { duration: 0 } : SPRING_SETTLE}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={dark ? "moon" : "sun"} className="ctl-icon" {...s}>
              {dark ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      </motion.button>
    </Tooltip>
  );
}

/* ------------------------------------------------------------------ */
/* Music                                                               */
/* idle -> loading (first play only, fetching samples) -> playing      */
/* playing -> idle (2 s fade out handled by the audio engine)          */
/* ------------------------------------------------------------------ */

type Phase = "idle" | "loading" | "playing";

const STATUS: Record<Phase, string> = {
  idle: "Music off",
  loading: "Loading piano",
  playing: "Music playing",
};

export function MusicToggle() {
  const player = useRef<AmbientPiano | null>(null);
  const mounted = useRef(true);
  const [phase, setPhase] = useState<Phase>("idle");
  const reduced = useReducedMotion();
  const s = swap(reduced);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      player.current?.stop();
    };
  }, []);

  const toggle = async () => {
    if (phase === "loading") return;
    if (phase === "playing") {
      player.current?.stop();
      setPhase("idle");
      return;
    }
    setPhase("loading");
    try {
      if (!player.current) {
        const { AmbientPiano } = await import("./ambient");
        player.current = new AmbientPiano();
      }
      await player.current.start();
      if (mounted.current) setPhase("playing");
    } catch {
      if (mounted.current) setPhase("idle");
    }
  };

  const playing = phase === "playing";

  return (
    <Tooltip content="Piano: Salamander Grand Piano by Alexander Holm, CC BY 3.0">
      <motion.button
        type="button"
        onClick={toggle}
        aria-pressed={playing}
        aria-busy={phase === "loading"}
        aria-label={playing ? "Turn music off" : "Play soft piano music"}
        data-phase={phase}
        className="ctl ctl-round"
        whileTap={reduced ? undefined : { scale: 0.94 }}
        transition={SPRING_SETTLE}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={phase} className="ctl-icon" {...s}>
            {phase === "loading" ? (
              <span className="ctl-spinner" aria-hidden="true" />
            ) : playing ? (
              <Music2 aria-hidden="true" />
            ) : (
              <VolumeX aria-hidden="true" />
            )}
          </motion.span>
        </AnimatePresence>

        <AnimatePresence>
          {playing && !reduced && (
            <motion.span
              key="breath"
              aria-hidden="true"
              className="ctl-breath"
              initial={{ opacity: 0, scale: 1 }}
              animate={{ opacity: [0.5, 0], scale: [1, 1.4] }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 2.4, ease: EASE_IN_OUT, repeat: Infinity }}
            />
          )}
        </AnimatePresence>

        <span className="ctl-sr" aria-live="polite">
          {STATUS[phase]}
        </span>
      </motion.button>
    </Tooltip>
  );
}

export default function Controls({ inline = false }: { inline?: boolean }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <div className="ctl-group" data-inline={inline ? "" : undefined}>
        <MusicToggle />
        <ThemeToggle />
      </div>
    </LazyMotion>
  );
}
