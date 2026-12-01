import { useEffect, useRef, useState } from "react";

// A muted, looping video for a project card. The still image shows first;
// the video only downloads after the page has loaded and while the card is
// on screen, and it stays as a still for people who prefer reduced motion.
export default function CoverVideo({
  src,
  poster,
  label,
  className = "",
}: {
  src: string;
  poster: string;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let visible = false;
    let pageReady = document.readyState === "complete";
    const update = () => {
      if (!visible || !pageReady) {
        el.pause();
        return;
      }
      setLoad(true);
      el.play().catch(() => {});
    };
    const onLoad = () => {
      pageReady = true;
      update();
    };
    window.addEventListener("load", onLoad);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        update();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener("load", onLoad);
    };
  }, []);

  return (
    <video
      ref={ref}
      src={load ? src : undefined}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      className={className}
    />
  );
}
