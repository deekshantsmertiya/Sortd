/**
 * Reads like counts for posts on Sortd's own Instagram Business/Creator account (Instagram Graph API).
 * Needs INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_ACCOUNT_ID. Instagram only exposes like counts
 * for accounts you own; posts from other accounts get no count.
 */
const TTL_MS = 10 * 60 * 1000;
const MAX_PAGES = 10; // up to ~500 recent posts
let cache: { at: number; likes: Map<string, number> } | null = null;

export const instagramConfigured = () => !!(process.env.INSTAGRAM_ACCESS_TOKEN && process.env.INSTAGRAM_ACCOUNT_ID);

/** shortcode → like count, for the account's recent posts. Empty map if not configured or the API fails. */
export async function getInstagramLikes(): Promise<Map<string, number>> {
  if (!instagramConfigured()) return new Map();
  if (cache && Date.now() - cache.at < TTL_MS) return cache.likes;
  const token = process.env.INSTAGRAM_ACCESS_TOKEN!;
  const id = process.env.INSTAGRAM_ACCOUNT_ID!;
  const version = process.env.INSTAGRAM_GRAPH_VERSION || "v21.0";
  const likes = new Map<string, number>();
  let url: string | undefined = `https://graph.facebook.com/${version}/${id}/media?fields=shortcode,permalink,like_count&limit=50&access_token=${encodeURIComponent(token)}`;
  try {
    for (let page = 0; url && page < MAX_PAGES; page++) {
      const res: Response = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`Instagram API ${res.status}`);
      const data: { data?: { shortcode?: string; permalink?: string; like_count?: number }[]; paging?: { next?: string } } = await res.json();
      for (const m of data.data || []) {
        const code = m.shortcode || m.permalink?.match(/\/(?:p|reels?|tv)\/([A-Za-z0-9_-]+)/)?.[1];
        if (code && typeof m.like_count === "number") likes.set(code, m.like_count);
      }
      url = data.paging?.next;
    }
    cache = { at: Date.now(), likes };
    return likes;
  } catch (err) {
    console.error("Instagram like fetch failed:", err);
    return cache?.likes || new Map(); // keep showing the last good numbers
  }
}
