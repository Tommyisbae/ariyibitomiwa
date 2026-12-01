// Shared motion language for the site's UI.
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const SPRING_SETTLE = { type: "spring", duration: 0.3, bounce: 0 } as const;
export const SPRING_TRAVEL = { type: "spring", duration: 0.4, bounce: 0.15 } as const;

// Crisp swap for icons and labels: a little blur and scale instead of a flat fade.
export const swap = (reduced: boolean | null) =>
  reduced
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.12 },
      }
    : {
        initial: { opacity: 0, scale: 0.94, filter: "blur(3px)" },
        animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
        exit: { opacity: 0, scale: 0.94, filter: "blur(3px)" },
        transition: { duration: 0.2, ease: EASE_OUT },
      };
