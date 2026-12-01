import type { ImgHTMLAttributes } from "react";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  src: string;
  sizes?: string;
};

const LOCAL = /^\/(projects|case-studies)\/([^/]+)\.(jpe?g|png|webp|avif)$/i;
const CONTRA = "https://media.contra.com/image/upload/";

// Contra serves resized images when the size is part of the URL.
export function contraUrl(src: string, width: number) {
  return src.replace(
    /image\/upload\/[^/]+\//,
    `image/upload/f_auto,q_auto,c_limit,w_${width}/`,
  );
}

export default function Picture({
  src,
  sizes = "(min-width: 640px) 620px, 100vw",
  alt = "",
  ...img
}: Props) {
  const local = src.match(LOCAL);
  if (local) {
    const base = `/img/${local[1]}/${local[2]}`;
    const set = (ext: string) =>
      `${base}-640.${ext} 640w, ${base}-960.${ext} 960w, ${base}-1240.${ext} 1240w`;
    return (
      <picture>
        <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
        <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
        <img
          src={`${base}-1240.webp`}
          alt={alt}
          decoding="async"
          {...img}
          onError={(e) => {
            // If the small versions are missing, fall back to the original file.
            const el = e.currentTarget;
            if (el.dataset.fallback) return;
            el.dataset.fallback = "1";
            el.closest("picture")?.querySelectorAll("source").forEach((s) => s.remove());
            el.src = src;
          }}
        />
      </picture>
    );
  }
  if (src.startsWith(CONTRA)) {
    return (
      <img
        src={contraUrl(src, 1400)}
        srcSet={`${contraUrl(src, 800)} 800w, ${contraUrl(src, 1400)} 1400w, ${contraUrl(src, 2000)} 2000w`}
        sizes={sizes}
        alt={alt}
        decoding="async"
        {...img}
      />
    );
  }
  return <img src={src} alt={alt} decoding="async" {...img} />;
}
