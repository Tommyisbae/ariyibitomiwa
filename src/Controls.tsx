import { AnimatePresence, LazyMotion, domAnimation, m as motion } from "motion/react";
import { Moon, Music2, Sun, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AmbientPiano } from "./ambient";

function useTheme() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );

  const toggle = () => {
    const next = !dark;
    const root = document.documentElement;
    root.classList.add("theme-transition");
    root.classList.toggle("dark", next);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", next ? "#0e0e10" : "#ffffff");
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* private mode: theme just won't persist */
    }
    window.setTimeout(() => root.classList.remove("theme-transition"), 600);
    setDark(next);
  };

  return { dark, toggle };
}

const spring = { type: "spring", stiffness: 500, damping: 32 } as const;

export function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      className="relative flex h-8 w-[56px] items-center rounded-full bg-surface p-1 transition-colors hover:bg-surface-2"
    >
      <motion.span
        initial={false}
        animate={{ x: dark ? 24 : 0 }}
        transition={spring}
        className="grid size-6 place-items-center rounded-full bg-bg text-fg shadow-sm"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={dark ? "moon" : "sun"}
            initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="grid place-items-center"
          >
            {dark ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  );
}

export function MusicToggle() {
  const player = useRef<AmbientPiano | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => () => player.current?.stop(), []);

  const toggle = async () => {
    if (!player.current) {
      const { AmbientPiano } = await import("./ambient");
      player.current = new AmbientPiano();
    }
    if (on) {
      player.current.stop();
      setOn(false);
    } else {
      await player.current.start();
      setOn(true);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Turn music off" : "Play soft piano music"}
      title={on ? "Turn music off" : "Play soft piano"}
      className="relative grid size-8 place-items-center rounded-full bg-surface text-muted transition-colors hover:bg-surface-2 hover:text-fg"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={on ? "on" : "off"}
          initial={{ y: 6, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -6, opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="grid place-items-center"
        >
          {on ? <Music2 className="size-3.5 text-fg" /> : <VolumeX className="size-3.5" />}
        </motion.span>
      </AnimatePresence>
      {on && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-fg/30"
          initial={{ scale: 1, opacity: 0.6 }}
          animate={{ scale: 1.35, opacity: 0 }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
        />
      )}
    </button>
  );
}

export default function Controls({ inline = false }: { inline?: boolean }) {
  return (
    <LazyMotion features={domAnimation} strict>
    <div
      className={
        inline
          ? "flex items-center gap-2"
          : "fixed right-4 top-4 z-50 flex items-center gap-2 md:right-6 md:top-6"
      }
    >
      <MusicToggle />
      <ThemeToggle />
    </div>
    </LazyMotion>
  );
}
