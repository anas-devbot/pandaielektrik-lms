"use client";
import { useState } from "react";

// Facade: poster dahulu. Iframe youtube-nocookie hanya dimuat selepas klik. Tiada autoplay.
export function LandingVideo({ youtubeId, title }: { youtubeId: string; title: string }) {
  const [main, setMain] = useState(false);
  if (main) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}`}
          title={title} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
          className="size-full border-0"
        />
      </div>
    );
  }
  return (
    <button type="button" onClick={() => setMain(true)} aria-label={`Main video: ${title}`}
      className="group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg bg-navy text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy">
      <span aria-hidden className="flex size-16 items-center justify-center rounded-full bg-kuning text-kuning-teks">
        <svg viewBox="0 0 24 24" className="size-7 fill-current"><path d="M8 5v14l11-7z" /></svg>
      </span>
      <span className="absolute bottom-3 left-3 text-sm font-semibold">{title}</span>
    </button>
  );
}
