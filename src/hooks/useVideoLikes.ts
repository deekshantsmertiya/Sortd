"use client";

import { useCallback, useEffect, useState } from "react";
import type { VideoStory } from "@/types";
import { parseInstagramUrl } from "@/lib/instagram";

const LIKED_KEY = "sortd_liked_videos";
type Counts = Record<string, { site: number; instagram: number | null }>;

const readLiked = (): Record<string, boolean> => {
  try { return JSON.parse(localStorage.getItem(LIKED_KEY) || "{}"); } catch { return {}; }
};

/** 1234 → "1.2K", 1500000 → "1.5M" */
export const formatCount = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0).replace(/\.0$/, "")}M` : n >= 1e3 ? `${(n / 1e3).toFixed(n < 1e4 ? 1 : 0).replace(/\.0$/, "")}K` : String(n);

/** Instagram likes + site likes (MongoDB) for the given videos; this browser's liked state is kept locally. */
export function useVideoLikes(videos: VideoStory[]) {
  const [counts, setCounts] = useState<Counts>({});
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [siteLikesEnabled, setSiteLikesEnabled] = useState(true);
  const key = videos.map((v) => `${v.id}:${parseInstagramUrl(v.videoUrl)?.code || ""}`).join(",");

  useEffect(() => setLiked(readLiked()), []);

  useEffect(() => {
    if (!key) return;
    let alive = true;
    fetch(`/api/videos/likes?v=${encodeURIComponent(key)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (alive && d) { setCounts(d.likes || {}); setSiteLikesEnabled(!!d.siteLikesEnabled); } })
      .catch(() => {});
    return () => { alive = false; };
  }, [key]);

  const total = useCallback((id: string) => {
    const c = counts[id];
    return (c?.instagram || 0) + (c?.site || 0);
  }, [counts]);

  const toggleLike = useCallback(async (id: string) => {
    const nowLiked = !liked[id];
    const save = (next: boolean) => setLiked((prev) => {
      const upd = { ...prev, [id]: next };
      if (!next) delete upd[id];
      try { localStorage.setItem(LIKED_KEY, JSON.stringify(upd)); } catch {}
      return upd;
    });
    const bump = (d: number) => setCounts((prev) => ({ ...prev, [id]: { instagram: prev[id]?.instagram ?? null, site: Math.max(0, (prev[id]?.site || 0) + d) } }));
    save(nowLiked);
    if (!siteLikesEnabled) return; // no database: heart still toggles for this visitor
    bump(nowLiked ? 1 : -1);
    try {
      const res = await fetch("/api/videos/likes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action: nowLiked ? "like" : "unlike" }) });
      if (!res.ok) throw new Error(String(res.status));
      const { site } = await res.json();
      setCounts((prev) => ({ ...prev, [id]: { instagram: prev[id]?.instagram ?? null, site } }));
    } catch {
      save(!nowLiked); bump(nowLiked ? -1 : 1); // undo on failure
    }
  }, [liked, siteLikesEnabled]);

  return { isLiked: (id: string) => !!liked[id], total, toggleLike };
}

/** Shares a link that opens this video on the site (native share sheet, or copies the link). Returns "copied" if copied. */
export async function shareVideo(video: VideoStory): Promise<"shared" | "copied" | "failed"> {
  const url = `${window.location.origin}/?video=${encodeURIComponent(video.id)}#videos`;
  if (navigator.share) {
    try { await navigator.share({ title: video.title, text: video.description, url }); return "shared"; }
    catch (e) { if ((e as Error)?.name === "AbortError") return "failed"; }
  }
  try { await navigator.clipboard.writeText(url); return "copied"; } catch { return "failed"; }
}
