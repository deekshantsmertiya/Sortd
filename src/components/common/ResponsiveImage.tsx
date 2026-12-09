"use client";

import React from "react";
import SafeImage from "@/components/common/SafeImage";

/** Recommended upload sizes, shown in the admin panel. */
export const DESKTOP_IMAGE_SIZE = { w: 1920, h: 1000, label: "1920 × 1000 px (landscape, ~2:1)" };
export const MOBILE_IMAGE_SIZE = { w: 1080, h: 720, label: "1080 × 720 px (3:2)" };

interface ResponsiveImageProps {
  desktopSrc: string;
  /** Falls back to desktopSrc when empty. */
  mobileSrc?: string;
  alt: string;
  /** sizes for the desktop/tablet image (shown from 768px up). */
  sizes?: string;
  /** sizes for the mobile image (shown below 768px). */
  mobileSizes?: string;
  priority?: boolean;
  /** cover = fill the box (crops edges); contain = fit the whole image. */
  fit?: "cover" | "contain";
}

/**
 * Mobile (< 768px) shows the mobile image; tablet and desktop show the desktop image.
 * Parent must be `relative` with a size; both images use `fill`. Hidden lazy images are not downloaded.
 */
export default function ResponsiveImage({ desktopSrc, mobileSrc, alt, sizes = "100vw", mobileSizes = "100vw", priority, fit = "cover" }: ResponsiveImageProps) {
  const fitClass = fit === "contain" ? "object-contain" : "object-cover";
  const mobile = mobileSrc?.trim();
  if (!mobile || mobile === desktopSrc) {
    return <SafeImage src={desktopSrc} alt={alt} fill className={fitClass} sizes={sizes} priority={priority} />;
  }
  return (
    <>
      <SafeImage src={mobile} alt={alt} fill className={`${fitClass} md:hidden`} sizes={mobileSizes} priority={priority} />
      <SafeImage src={desktopSrc} alt={alt} fill className={`${fitClass} hidden md:block`} sizes={sizes} priority={priority} />
    </>
  );
}
