"use client";

import React from "react";
import { Zap, Globe, Users, Tag } from "lucide-react";
import { getCategoryBadgeStyle, useCategories } from "@/hooks/categoryStyles";
import { DEFAULT_TAG_STYLE, useSiteSettings, type TagStyle } from "@/lib/siteSettings";

const ICONS: Record<string, React.ElementType> = { NEWS: Zap, CULTURE: Globe, COMMUNITY: Users };

interface CategoryTagProps {
  category: string;
  className?: string;
  /** Overrides for the admin live preview (unsaved values). */
  styleOverride?: Partial<TagStyle>;
  colorOverride?: { bg: string; text: string };
}

/** The one category label used across the site. One size for all tags. Size, spacing, icon and colours come from Admin › Site Settings › Category tags. */
export default function CategoryTag({ category, className = "", styleOverride, colorOverride }: CategoryTagProps) {
  useCategories(); // re-render once saved category colours load
  const { data: site } = useSiteSettings();
  const t: TagStyle = { ...DEFAULT_TAG_STYLE, ...(site?.tags || {}), ...(styleOverride || {}) };
  const badge = getCategoryBadgeStyle(category);
  const bg = colorOverride?.bg || badge.bgColor;
  const fg = colorOverride?.text || badge.textColor;
  const fs = t.fontSize; // one size for every tag, everywhere
  const Icon = ICONS[category.toUpperCase()] || Tag;

  return (
    <span
      className={`inline-flex items-center justify-center rounded-[4px] font-body uppercase leading-none whitespace-nowrap select-none ${className}`}
      style={{
        backgroundColor: bg,
        color: fg,
        fontSize: fs,
        fontWeight: t.fontWeight,
        letterSpacing: `${t.letterSpacing}px`,
        height: Math.round(fs * 2.3),
        paddingInline: Math.round(fs * 0.9),
        gap: Math.round(fs * 0.45),
      }}
    >
      {t.showIcon && <Icon aria-hidden="true" style={{ width: fs + 2, height: fs + 2 }} strokeWidth={2.5} />}
      <span>{category}</span>
    </span>
  );
}
