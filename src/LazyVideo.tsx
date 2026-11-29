import { useEffect, useRef, useState } from "react";

// Only downloads and plays the video once it scrolls near the screen.
export default function LazyVideo({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
        if (!el.src) return;
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  return (
    <video
      ref={ref}
      src={visible ? src : undefined}
      muted
      loop
      controls
      playsInline
      preload="none"
      autoPlay={visible}
      aria-label={label}
      className={`block h-auto w-full bg-gray-100 ${visible ? "" : "aspect-video"}`}
    />
  );
}
