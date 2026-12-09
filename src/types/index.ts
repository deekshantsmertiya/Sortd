export type CategoryType = string;

export interface Category {
  id: string;
  name: CategoryType;
  color: string;
  bgColor: string;
  /** Tag text colour. Empty = automatic (black on light backgrounds, white on dark). */
  textColor?: string;
}

export interface SeoSettings {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
}

/** Max characters (incl. spaces) for article titles: 65 always fits within 3 lines on the narrowest (mobile) card. */
export const ARTICLE_TITLE_MAX = 65;
/** Shorter than this and the headline sits on 1 line on desktop cards; aim for 36–65. */
export const ARTICLE_TITLE_IDEAL_MIN = 36;

export type ArticleStatus ="draft" | "published" | "scheduled" | "archived";

export interface Article {
  id: string;
  title: string;
  slug: string;
  category: CategoryType;
  excerpt: string;
  content: string[];
  /** Rich-text body (HTML) from the admin editor. When present it is rendered instead of `content`. */
  contentHtml?: string;
  /** Publishing state. Missing = published (legacy articles). */
  status?: ArticleStatus;
  /** UTC ISO instant when a scheduled article goes live. */
  scheduledAt?: string;
  /** IANA time zone the schedule was entered in (for display/editing). */
  scheduledTimeZone?: string;
  /** UTC ISO instant the article went live. */
  publishedAtIso?: string;
  /** Free-form tags (not shown on cards; used for filtering). */
  tags?: string[];
  seo?: SeoSettings;
  /** Desktop image (also used on tablet). */
  imageUrl: string;
  /** Optional mobile image (< 768px). Falls back to imageUrl. */
  mobileImageUrl?: string;
  publishedAt: string;
  readTime: string;
  /** Text of the yellow button on cards. Missing = "READ IN <readTime>"; empty = no button (the card is still clickable). */
  buttonLabel?: string;
  isPopular?: boolean;
  isLatest?: boolean;
  isHighlight?: boolean;
  isHero?: boolean;
  subCategory?: string;
  author?: {
    name: string;
    avatarUrl: string;
    role: string;
  };
}

/** The card button text for an article ("" = hide the button). */
export const articleButtonLabel = (a: Pick<Article, "buttonLabel" | "readTime">) =>
  a.buttonLabel !== undefined ? a.buttonLabel.trim() : a.readTime ? `READ IN ${a.readTime}` : "";

export interface VideoStory {
  id: string;
  title: string;
  description: string;
  category: CategoryType;
  thumbnailUrl: string;
  duration: string;
  videoUrl?: string;
  longDescription?: string;
  /** Yellow label in the video player. Missing = "READ IN 60 SECONDS"; empty = no label. */
  buttonLabel?: string;
}

/** The video player label ("" = hide it). */
export const videoButtonLabel = (v: Pick<VideoStory, "buttonLabel">) => (v.buttonLabel !== undefined ? v.buttonLabel.trim() : "READ IN 60 SECONDS");

export interface PersonSpotlight {
  id: string;
  name: string;
  title: string;
  quote: string;
  imageUrl: string;
  category: CategoryType;
}

export interface LocationItem {
  id: string;
  name: string;
  tagline: string;
  landmarkType: "museum" | "frame" | "burj" | "atlantis" | "marina" | "creek" | "mosque" | "souk" | "fort";
  articleCount: number;
  imageUrl?: string;
}
