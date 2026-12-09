"use client";

import React from "react";
import Link from "next/link";
import ResponsiveImage from "@/components/common/ResponsiveImage";
import { Clock, Zap, Globe, Users } from "lucide-react";
import { motion } from "framer-motion";
import { Article, articleButtonLabel } from "@/types";
import { getCategoryBadgeStyle, useCategories } from "@/hooks/categoryStyles";
import CategoryTag from "@/components/common/CategoryTag";
import { useSiteSettings } from "@/lib/siteSettings";

interface ArticleCardProps {
  article: Article;
  className?: string;
}

export default function ArticleCard({ article, className = "" }: ArticleCardProps) {
  useCategories(); // re-render with saved category colours once the page has loaded
  const showTime = !!useSiteSettings().data?.showPublishTime; // Admin › Site Settings › Show publishing time
  const badgeStyle = getCategoryBadgeStyle(article.category);

  const getIcon = (catName: string) => {
    switch (catName.toUpperCase()) {
      case "NEWS":
        return <Zap className="w-3 h-3 text-current fill-current" />;
      case "CULTURE":
        return <Globe className="w-3 h-3 text-current" />;
      case "COMMUNITY":
        return <Users className="w-3 h-3 text-current" />;
      default:
        return <Zap className="w-3 h-3 text-current" />;
    }
  };

  const icon = getIcon(article.category);

  return (
    <Link href={`/article/${article.slug}`} className={`group flex flex-col h-full w-full ${className}`}>
      <motion.div
        transition={{ duration: 0.2 }}
        className="flex flex-col h-full w-full bg-white rounded-[10px] border-2 border-[#F0F0F0] transition-colors duration-300 overflow-hidden"
      >
        {/* Image Container (Upper part, rounded at top) */}
        <div className="relative w-full h-[155px] overflow-hidden bg-gray-100 flex-shrink-0">
          <ResponsiveImage
            desktopSrc={article.imageUrl}
            mobileSrc={article.mobileImageUrl}
            alt={article.title}
            mobileSizes="248px"
            sizes="298px"
          />
        </div>

        {/* Content Section (Lower part, rounded at bottom) */}
        <div className={`${showTime ? "h-[151px] justify-between" : "flex-1"} pt-[12px] px-[12px] pb-[14px] flex flex-col flex-shrink-0 bg-white`}>
          <div className="flex flex-col">
            {/* Category Tag (Inline, below image) */}
            <CategoryTag category={article.category} className="self-start mb-[8px]" />

            {/* Uppercase Headline */}
            <h3 className={`font-heading font-normal text-[20px] leading-[21px] tracking-[0.4px] uppercase text-[#0A0A0A] line-clamp-2 h-[42px] text-balance group-hover:text-sortd-pink transition-colors ${showTime ? "mb-[6px]" : "mb-[12px]"}`}>
              {article.title}
            </h3>

            {/* Published time */}
            {showTime && (
              <span className="text-[10px] font-semibold text-sortd-grey uppercase tracking-wider block mb-[10px] truncate">
                {article.publishedAt}
              </span>
            )}
          </div>

          {/* Bottom Yellow Read-time Button */}
          {articleButtonLabel(article) && (
          <div className="self-start">
            <span className="inline-flex items-center gap-[5px] px-[8px] py-[4px] h-[23px] rounded-none bg-[#FFD100] text-sortd-black font-body font-bold text-[9px] uppercase tracking-wider group-hover:bg-[#E0B800] transition-colors shadow-sm">
              <Clock className="w-3.5 h-3.5 text-sortd-black" />
              <span>{articleButtonLabel(article)}</span>
            </span>
          </div>
          )}
        </div>
      </motion.div>
    </Link>
  );
}
