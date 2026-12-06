"use client";

import React, { useEffect, useRef, useState } from "react";
import EmptyState from "@/components/common/EmptyState";
import { isInstagramUrl, getInstagramEmbedUrl } from "@/lib/instagram";

interface VideoMediaProps {
  videoUrl?: string;
  posterUrl?: string;
  /** Story mode (mobile): loops with no controls. Otherwise plays once with controls. Both start muted. */
  story?: boolean;
  className?: string;
}

/**
 * Plays a video story from an MP4 link or an Instagram post/reel link.
 * - Any aspect ratio is shown whole (never cropped); spare space is filled
 *   with a blurred, dimmed copy of the same video instead of black bars.
 * - No link, or a link that fails to load, shows "Nothing to show here".
 */
export default function VideoMedia({ videoUrl, posterUrl, story = false, className = "" }: VideoMediaProps) {
  const [failed, setFailed] = useState(false);
  // Story mode + Instagram: a see-through layer keeps swipes working; a tap lifts it so Instagram's play button can be pressed.
  const [igInteract, setIgInteract] = useState(false);
  const igTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tapStart = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => () => { if (igTimer.current) clearTimeout(igTimer.current); }, []);
  const liftOverlay = () => {
    setIgInteract(true);
    if (igTimer.current) clearTimeout(igTimer.current);
    igTimer.current = setTimeout(() => setIgInteract(false), 4000);
  };
  const mainRef = useRef<HTMLVideoElement>(null);
  const bgRef = useRef<HTMLVideoElement>(null);

  // New video → clear any earlier error.
  useEffect(() => { setFailed(false); setIgInteract(false); }, [videoUrl]);

  // Keep the blurred background in step with the main video.
  useEffect(() => {
    const main = mainRef.current;
    const bg = bgRef.current;
    if (!main || !bg) return;
    const sync = () => {
      if (Math.abs(bg.currentTime - main.currentTime) > 0.3) bg.currentTime = main.currentTime;
      if (main.paused) bg.pause(); else bg.play().catch(() => {});
    };
    main.addEventListener("play", sync);
    main.addEventListener("pause", sync);
    main.addEventListener("seeked", sync);
    main.addEventListener("timeupdate", sync);
    return () => {
      main.removeEventListener("play", sync);
      main.removeEventListener("pause", sync);
      main.removeEventListener("seeked", sync);
      main.removeEventListener("timeupdate", sync);
    };
  }, [videoUrl, failed]);

  const url = videoUrl?.trim();

  if (!url || failed) {
    return (
      <div className={`relative w-full h-full bg-black flex items-center justify-center overflow-hidden ${className}`}>
        {posterUrl && <img src={posterUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />}
        <div className="relative z-10 w-[80%] max-w-[320px]">
          <EmptyState dark message={url ? "This video couldn't be loaded" : "No video added yet"} />
          {story && <p className="mt-3 text-center text-[11px] font-semibold text-white/70">Swipe up for the next story</p>}
        </div>
      </div>
    );
  }

  if (isInstagramUrl(url)) {
    return (
      <div className={`relative w-full h-full bg-black flex items-center justify-center overflow-hidden ${className}`}>
        <iframe
          src={getInstagramEmbedUrl(url)}
          title="Instagram video"
          className="w-full h-full max-w-[540px] border-none bg-white"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          scrolling="no"
          onError={() => setFailed(true)}
        />
        {story && !igInteract && (
          <div
            className="absolute inset-0 z-[2]"
            aria-hidden="true"
            onTouchStart={(e) => { tapStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
            onTouchEnd={(e) => {
              const s0 = tapStart.current; const t = e.changedTouches[0];
              if (s0 && Math.abs(t.clientX - s0.x) < 10 && Math.abs(t.clientY - s0.y) < 10) liftOverlay();
            }}
            onClick={liftOverlay}
          />
        )}
        {story && !igInteract && (
          <span className="absolute top-20 left-1/2 -translate-x-1/2 z-[3] pointer-events-none rounded-full bg-black/60 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">Tap to play · Swipe for next</span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full bg-black overflow-hidden ${className}`}>
      {/* Blurred fill behind the video, so no shape ever leaves empty bars */}
      <video
        ref={bgRef}
        src={url}
        muted
        loop
        playsInline
        autoPlay
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-60 pointer-events-none"
      />
      {/* The real video, always shown whole */}
      <video
        ref={mainRef}
        src={url}
        poster={posterUrl}
        playsInline
        autoPlay
        muted
        loop={story}
        controls={!story}
        onError={(e) => {
          const err = e.currentTarget.error;
          console.warn(`[Sortd video] Couldn't load "${url}" (error ${err?.code ?? "?"}: ${err?.message || "no details"})`);
          setFailed(true);
        }}
        className="relative z-[1] w-full h-full object-contain"
      />
    </div>
  );
}
