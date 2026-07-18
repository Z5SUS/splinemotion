"use client";

import * as React from "react";
import Image from "next/image";
import { Play, Pause } from "lucide-react";

export function ProductPreview({
  videoUrl,
  thumbnailUrl,
  title,
}: {
  videoUrl: string | null;
  thumbnailUrl: string | null;
  title: string;
}) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = React.useState(false);

  function toggle() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  }

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border bg-muted">
      {videoUrl ? (
        <>
          <video
            ref={videoRef}
            src={videoUrl}
            poster={thumbnailUrl ?? undefined}
            muted
            loop
            playsInline
            onEnded={() => setPlaying(false)}
            className="h-full w-full object-cover"
          />
          <button
            onClick={toggle}
            aria-label={playing ? "Pause preview" : "Play preview"}
            className="group absolute inset-0 flex items-center justify-center bg-black/0 transition-colors hover:bg-black/10"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-background/90 shadow-lg backdrop-blur transition-transform group-hover:scale-105">
              {playing ? (
                <Pause className="h-6 w-6" />
              ) : (
                <Play className="h-6 w-6 translate-x-0.5" />
              )}
            </span>
          </button>
        </>
      ) : thumbnailUrl ? (
        <Image
          src={thumbnailUrl}
          alt={title}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          priority
        />
      ) : null}
    </div>
  );
}
