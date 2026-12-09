"use client";

import React, { useEffect, useState } from "react";
import { Save, RotateCcw, Palette, Link2, FileText, Tag, LayoutGrid } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { DEFAULT_SITE_SETTINGS, DEFAULT_TAG_STYLE, DEFAULT_LISTING_SETTINGS, DEFAULT_HOME_LATEST, getSiteSettings, saveSiteSettings, type SiteSettings, type SocialLinks, type TagStyle, type ListingSettings, type ListingMode } from "@/lib/siteSettings";
import { autoTextColor, getCategories, saveCategories } from "@/hooks/categoryStyles";
import CategoryTag from "@/components/common/CategoryTag";
import type { Category } from "@/types";

const HEX = /^#[0-9a-f]{6}$/i;

const SOCIAL_FIELDS: { key: keyof SocialLinks; label: string; placeholder: string }[] = [
  { key: "instagram", label: "Instagram", placeholder: "https://www.instagram.com/sortd.dubai" },
  { key: "facebook", label: "Facebook", placeholder: "https://www.facebook.com/sortddubai" },
  { key: "youtube", label: "YouTube", placeholder: "https://www.youtube.com/@sortddubai" },
  { key: "tiktok", label: "TikTok", placeholder: "https://www.tiktok.com/@sortd.dubai" },
  { key: "x", label: "X (Twitter)", placeholder: "https://x.com/sortddubai" },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://www.linkedin.com/company/sortd" },
  { key: "whatsapp", label: "WhatsApp", placeholder: "+971 50 000 0000 or https://wa.me/…" },
  { key: "email", label: "Contact email", placeholder: "hello@sortd.ae" },
];

function validateSocial(key: keyof SocialLinks, v: string): string | null {
  if (!v.trim()) return null;
  if (key === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : "Enter a valid email address.";
  if (key === "whatsapp" && /^\+?\d[\d\s-]{6,}$/.test(v.trim())) return null;
  return /^https?:\/\/\S+\.\S+/.test(v.trim()) ? null : "Enter a full link starting with https://";
}

function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (on: boolean) => void; label: string; hint: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="flex flex-col min-w-0">
        <span className="text-xs font-semibold text-sortd-black">{label}</span>
        <span className="text-[10px] text-sortd-grey font-medium">{hint}</span>
      </span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
        className={`relative flex-shrink-0 w-10 h-6 rounded-full transition-colors ${checked ? "bg-sortd-black" : "bg-gray-300"}`}>
        <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${checked ? "translate-x-4" : ""}`} />
      </button>
    </div>
  );
}

function Card({ icon, title, where, children }: { icon: React.ReactNode; title: string; where: string; children: React.ReactNode }) {
  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-4">
      <div>
        <h3 className="font-heading text-xl uppercase tracking-wider inline-flex items-center gap-2">{icon}{title}</h3>
        <p className="text-[11px] text-sortd-grey font-medium mt-0.5"><span className="font-bold text-sortd-black">Where it appears:</span> {where}</p>
      </div>
      {children}
    </section>
  );
}

export default function SiteSettingsPanel({ onSaved }: { onSaved: (msg: string) => void }) {
  const queryClient = useQueryClient();
  const [v, setV] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");

  const [cats, setCats] = useState<Category[]>([]);
  useEffect(() => { setV(getSiteSettings()); setCats(getCategories()); }, []);
  const patchTags = (p: Partial<TagStyle>) => { setV((s) => ({ ...s, tags: { ...s.tags, ...p } })); setDirty(true); };
  const patchListing = (p: Partial<ListingSettings>) => { setV((s) => ({ ...s, listing: { ...s.listing, ...p } })); setDirty(true); };
  const patchHomeLatest = (p: Partial<SiteSettings["homeLatest"]>) => { setV((s) => ({ ...s, homeLatest: { ...s.homeLatest, ...p } })); setDirty(true); };
  const patchCat = (id: string, p: Partial<Category>) => { setCats((list) => list.map((c) => (c.id === id ? { ...c, ...p } : c))); setDirty(true); };
  const badCat = cats.find((c) => !HEX.test(c.color) || (c.textColor && !HEX.test(c.textColor)));
  const patch = (p: Partial<SiteSettings>) => { setV((s) => ({ ...s, ...p })); setDirty(true); };
  const patchSocial = (k: keyof SocialLinks, val: string) => { setV((s) => ({ ...s, social: { ...s.social, [k]: val } })); setDirty(true); };

  const socialErrors = SOCIAL_FIELDS.map((f) => [f.key, validateSocial(f.key, v.social[f.key] || "")] as const).filter(([, e]) => e);
  const colorOk = /^#[0-9a-f]{6}$/i.test(v.articleLineColor);

  const save = () => {
    if (!colorOk) return setError("The article line colour must be a hex value like #E8185A.");
    if (!v.about.title.trim() || !v.about.body.trim()) return setError("The About page needs a title and some text.");
    if (badCat) return setError(`The colours for ${badCat.name} must be hex values like #FFD100.`);
    const t = v.tags;
    if (!(t.fontSize >= 7 && t.fontSize <= 20) || !(t.letterSpacing >= 0 && t.letterSpacing <= 5)) return setError("Tag sizes are out of range: size 7–20 px, letter spacing 0–5 px.");
    if (!(v.listing.itemsPerPage >= 4 && v.listing.itemsPerPage <= 48)) return setError("Articles per page must be between 4 and 48.");
    if (!(v.listing.columns >= 1 && v.listing.columns <= 6)) return setError("Cards per row must be between 1 and 6.");
    if (v.listing.mobileColumns !== 1 && v.listing.mobileColumns !== 2) return setError("Mobile cards per row must be 1 or 2.");
    if (socialErrors.length) return setError(`Fix the ${socialErrors.length} highlighted link${socialErrors.length > 1 ? "s" : ""} before saving.`);
    try {
      saveSiteSettings({ ...v, social: Object.fromEntries(Object.entries(v.social).map(([k, x]) => [k, (x || "").trim()])) as SocialLinks });
      saveCategories(cats.map((c) => ({ ...c, bgColor: c.color, textColor: c.textColor || undefined })));
      queryClient.invalidateQueries({ queryKey: ["site_settings"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setDirty(false);
      setError("");
      onSaved("Site settings saved. Changes are live on the website.");
    } catch (e) {
      setError(`Couldn't save settings: ${(e as Error).message}`);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading font-normal text-3xl uppercase tracking-wider">Site Settings</h2>
          <p className="text-xs text-sortd-grey font-medium mt-1">Design colours, category tags, the About page and footer links. Click Save to apply.</p>
        </div>
        <button type="button" onClick={save} disabled={!dirty} className="h-10 px-5 rounded-[8px] bg-sortd-black text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 disabled:opacity-40">
          <Save className="w-3.5 h-3.5" />{dirty ? "Save site settings" : "Saved"}
        </button>
      </div>
      {error && <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">{error}</div>}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card icon={<Palette className="w-5 h-5" />} title="Article line colour" where="the vertical line (and text) beside pull-quotes inside every article page.">
          <div className="flex flex-wrap items-center gap-3">
            <input type="color" value={colorOk ? v.articleLineColor : "#E8185A"} onChange={(e) => patch({ articleLineColor: e.target.value })} aria-label="Article line colour" className="w-11 h-11 rounded-[8px] border border-gray-200 cursor-pointer p-0" />
            <input value={v.articleLineColor} onChange={(e) => patch({ articleLineColor: e.target.value })} maxLength={7} aria-label="Article line colour hex" className={`w-28 px-3 py-2.5 bg-gray-55 border ${colorOk ? "border-gray-200" : "border-red-400"} rounded-[8px] text-xs font-mono font-bold uppercase focus:outline-none focus:border-sortd-black`} />
            <button type="button" onClick={() => patch({ articleLineColor: DEFAULT_SITE_SETTINGS.articleLineColor })} className="text-[10px] font-bold uppercase tracking-wider text-sortd-pink hover:underline inline-flex items-center gap-1"><RotateCcw className="w-3 h-3" />Reset to pink</button>
          </div>
          {/* Live preview */}
          <blockquote className="pl-4 py-1 font-body font-bold text-[15px] leading-snug" style={{ borderLeft: `4px solid ${colorOk ? v.articleLineColor : "#E8185A"}`, color: colorOk ? v.articleLineColor : "#E8185A" }}>
            “Preview: this is how a pull-quote looks in an article.”
          </blockquote>
        </Card>

      </div>

      <Card icon={<LayoutGrid className="w-5 h-5" />} title="Homepage Latest Stories row" where="the “LATEST STORIES” row on the homepage (the “View all” page is set in Listing & pagination below).">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-sortd-grey uppercase tracking-wider">Cards in the row (desktop)</span>
            <select
              value={v.homeLatest.desktopCards}
              onChange={(e) => patchHomeLatest({ desktopCards: Number(e.target.value) })}
              className="w-full px-3 py-2.5 bg-white border border-gray-200 focus:border-sortd-black rounded-[8px] text-xs font-bold focus:outline-none"
            >
              {[2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} cards in one row</option>)}
            </select>
            <span className="text-[10px] text-sortd-grey font-medium">How many of the newest “Latest Stories” articles show side by side.</span>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-sortd-grey uppercase tracking-wider">Cards visible (mobile)</span>
            <select
              value={v.homeLatest.mobileCards}
              onChange={(e) => patchHomeLatest({ mobileCards: Number(e.target.value) as 1 | 1.5 | 2 })}
              className="w-full px-3 py-2.5 bg-white border border-gray-200 focus:border-sortd-black rounded-[8px] text-xs font-bold focus:outline-none"
            >
              <option value={1}>1 card (full width)</option>
              <option value={1.5}>1 card + peek of the next</option>
              <option value={2}>2 cards</option>
            </select>
            <span className="text-[10px] text-sortd-grey font-medium">On phones the row stays swipeable; this sets how many fit on screen.</span>
          </label>
        </div>
        <button type="button" onClick={() => patchHomeLatest(DEFAULT_HOME_LATEST)} className="self-start text-[10px] font-bold uppercase tracking-wider text-sortd-pink hover:underline inline-flex items-center gap-1"><RotateCcw className="w-3 h-3" />Reset to default</button>
      </Card>

      <Card icon={<LayoutGrid className="w-5 h-5" />} title="Listing & pagination" where="the All Stories, News, Culture and Community “view all” pages, and the Latest Stories page.">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-sortd-grey uppercase tracking-wider">Articles per page</span>
            <input
              type="number"
              min={4}
              max={48}
              step={1}
              value={v.listing.itemsPerPage}
              onChange={(e) => patchListing({ itemsPerPage: e.target.value === "" ? 0 : Number(e.target.value) })}
              className="w-full px-3 py-2.5 bg-gray-55 border border-gray-200 focus:border-sortd-black rounded-[8px] text-xs font-bold focus:outline-none"
            />
            <span className="text-[10px] text-sortd-grey font-medium">Shown per page (pagination), or loaded per batch (infinite scroll). 10–12 is typical.</span>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-sortd-grey uppercase tracking-wider">Browsing style</span>
            <select
              value={v.listing.mode}
              onChange={(e) => patchListing({ mode: e.target.value as ListingMode })}
              className="w-full px-3 py-2.5 bg-white border border-gray-200 focus:border-sortd-black rounded-[8px] text-xs font-bold focus:outline-none"
            >
              <option value="pagination">Pagination (page numbers)</option>
              <option value="infinite">Infinite scroll</option>
            </select>
            <span className="text-[10px] text-sortd-grey font-medium">Infinite scroll loads the next batch smoothly as the reader scrolls down.</span>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-sortd-grey uppercase tracking-wider">Cards per row (desktop)</span>
            <select
              value={v.listing.columns}
              onChange={(e) => patchListing({ columns: Number(e.target.value) })}
              className="w-full px-3 py-2.5 bg-white border border-gray-200 focus:border-sortd-black rounded-[8px] text-xs font-bold focus:outline-none"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n} {n === 1 ? "card" : "cards"} per row</option>
              ))}
            </select>
            <span className="text-[10px] text-sortd-grey font-medium">Tablet scales down automatically between mobile and this.</span>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-sortd-grey uppercase tracking-wider">Cards per row (mobile)</span>
            <select
              value={v.listing.mobileColumns}
              onChange={(e) => patchListing({ mobileColumns: Number(e.target.value) as 1 | 2 })}
              className="w-full px-3 py-2.5 bg-white border border-gray-200 focus:border-sortd-black rounded-[8px] text-xs font-bold focus:outline-none"
            >
              <option value={1}>1 card per row</option>
              <option value={2}>2 cards per row</option>
            </select>
            <span className="text-[10px] text-sortd-grey font-medium">How cards lay out on phones, independent of desktop.</span>
          </label>
        </div>
        <button type="button" onClick={() => patchListing(DEFAULT_LISTING_SETTINGS)} className="self-start text-[10px] font-bold uppercase tracking-wider text-sortd-pink hover:underline inline-flex items-center gap-1"><RotateCcw className="w-3 h-3" />Reset to default</button>
      </Card>

      <Card icon={<Tag className="w-5 h-5" />} title="Category tags" where="every category label (NEWS, CULTURE, COMMUNITY…) on article cards, lists, videos, the Highlight block and article pages. All tags share these settings so they always match.">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {([
            ["fontSize", "Tag size (px)", "Every tag on the site", 7, 20, 0.5],
            ["letterSpacing", "Letter spacing (px)", "Space between letters", 0, 5, 0.1],
          ] as const).map(([k, label, hint, min, max, step]) => (
            <label key={k} className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-sortd-grey uppercase tracking-wider">{label}</span>
              <input type="number" min={min} max={max} step={step} value={v.tags[k]} onChange={(e) => patchTags({ [k]: e.target.value === "" ? 0 : Number(e.target.value) } as Partial<TagStyle>)} className="w-full px-3 py-2.5 bg-gray-55 border border-gray-200 focus:border-sortd-black rounded-[8px] text-xs font-bold focus:outline-none" />
              <span className="text-[10px] text-sortd-grey font-medium">{hint}</span>
            </label>
          ))}
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-sortd-grey uppercase tracking-wider">Boldness</span>
            <select value={v.tags.fontWeight} onChange={(e) => patchTags({ fontWeight: Number(e.target.value) as TagStyle["fontWeight"] })} className="w-full px-3 py-2.5 bg-white border border-gray-200 focus:border-sortd-black rounded-[8px] text-xs font-bold focus:outline-none">
              <option value={600}>Semi-bold</option><option value={700}>Bold</option><option value={800}>Extra bold</option>
            </select>
          </label>
        </div>
        <Switch checked={v.tags.showIcon} onChange={(on) => patchTags({ showIcon: on })} label="Show icon on tags" hint="The small icon before NEWS, CULTURE, COMMUNITY… Off by default." />
        <Switch checked={v.showPublishTime} onChange={(on) => patch({ showPublishTime: on })} label="Show publishing time" hint="“2 hours ago” on article cards, lists and videos. Off by default." />

        <div className="flex flex-col gap-2">
          <span className="text-[10px] font-bold text-sortd-grey uppercase tracking-wider">Colours per category</span>
          {cats.map((c) => {
            const text = c.textColor || autoTextColor(HEX.test(c.color) ? c.color : "#FFD100");
            return (
              <div key={c.id} className="flex flex-wrap items-center gap-3 p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                <span className="w-28 text-xs font-bold text-sortd-black truncate">{c.name}</span>
                <label className="flex items-center gap-1.5 text-[10px] font-bold text-sortd-grey uppercase">Background
                  <input type="color" value={HEX.test(c.color) ? c.color : "#FFD100"} onChange={(e) => patchCat(c.id, { color: e.target.value })} aria-label={`${c.name} background colour`} className="w-8 h-8 rounded border border-gray-200 cursor-pointer p-0" />
                </label>
                <label className="flex items-center gap-1.5 text-[10px] font-bold text-sortd-grey uppercase">Text
                  <input type="color" value={text} onChange={(e) => patchCat(c.id, { textColor: e.target.value })} aria-label={`${c.name} text colour`} className="w-8 h-8 rounded border border-gray-200 cursor-pointer p-0" />
                </label>
                {c.textColor && <button type="button" onClick={() => patchCat(c.id, { textColor: undefined })} className="text-[10px] font-bold uppercase text-sortd-pink hover:underline">Auto text</button>}
                <span className="ml-auto flex items-center gap-2">
                  <CategoryTag category={c.name} styleOverride={v.tags} colorOverride={{ bg: HEX.test(c.color) ? c.color : "#FFD100", text }} />
                </span>
              </div>
            );
          })}
          <span className="text-[10px] text-sortd-grey font-medium">Background colours are shared with the Categories tab. &ldquo;Auto text&rdquo; picks black or white for the best contrast.</span>
        </div>
        <button type="button" onClick={() => patchTags(DEFAULT_TAG_STYLE)} className="self-start text-[10px] font-bold uppercase tracking-wider text-sortd-pink hover:underline inline-flex items-center gap-1"><RotateCcw className="w-3 h-3" />Reset sizes to default</button>
      </Card>

      <Card icon={<FileText className="w-5 h-5" />} title="About page" where="the page at /about, opened by “About” in the header menu, the mobile menu and the footer.">
        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-bold text-sortd-grey uppercase tracking-wider">Page title</span>
          <input value={v.about.title} onChange={(e) => patch({ about: { ...v.about, title: e.target.value } })} maxLength={60} className="w-full px-3 py-2.5 bg-gray-55 border border-gray-200 focus:border-sortd-black rounded-[8px] text-xs font-semibold focus:outline-none" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[10px] font-bold text-sortd-grey uppercase tracking-wider">Text</span>
          <textarea rows={7} value={v.about.body} onChange={(e) => patch({ about: { ...v.about, body: e.target.value } })} className="w-full px-3 py-2.5 bg-gray-55 border border-gray-200 focus:border-sortd-black rounded-[8px] text-xs font-medium leading-relaxed focus:outline-none resize-y" />
          <span className="text-[10px] text-sortd-grey font-medium">Leave a blank line between paragraphs.</span>
        </label>
        <a href="/about" target="_blank" rel="noopener noreferrer" className="self-start text-[10px] font-bold uppercase tracking-wider text-sortd-pink hover:underline">Open the About page ↗</a>
      </Card>

      <Card icon={<Link2 className="w-5 h-5" />} title="Footer › Connect links" where="the CONNECT icons in the website footer (desktop and mobile). Leave a field empty to hide that icon.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SOCIAL_FIELDS.map((f) => {
            const err = validateSocial(f.key, v.social[f.key] || "");
            return (
              <label key={f.key} className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-sortd-grey uppercase tracking-wider">{f.label}</span>
                <input value={v.social[f.key] || ""} onChange={(e) => patchSocial(f.key, e.target.value)} placeholder={f.placeholder} className={`w-full px-3 py-2.5 bg-gray-55 border ${err ? "border-red-400" : "border-gray-200"} focus:border-sortd-black rounded-[8px] text-xs font-semibold focus:outline-none`} />
                {err && <span className="text-[10px] font-semibold text-red-600">{err}</span>}
              </label>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
