import { useEffect, useRef, useState } from "react";

// A muted, looping video laid over a project card's still image. The still
// (a normal responsive image) is what paints first; the video fades in on top
// the video only downloads after the page has loaded and while the card is
// on screen, and it stays as a still for people who prefer reduced motion.
export default function CoverVideo({
  src,
  label,
  className = "",
}: {
  src: string;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [playing, setPlaying] = useState(false);
  const visibleRef = useRef(false);

  // Once the source is attached, start playing if the card is still on screen.
  useEffect(() => {
    if (load && visibleRef.current) ref.current?.play().catch(() => {});
  }, [load]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let pageReady = document.readyState === "complete";
    const update = () => {
      if (!visibleRef.current || !pageReady) {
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
        visibleRef.current = entry.isIntersecting;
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
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      onPlaying={() => setPlaying(true)}
      data-playing={playing ? "" : undefined}
      className={`${className} absolute inset-0 opacity-0 transition-opacity duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] data-[playing]:opacity-100`}
    />
  );
}
