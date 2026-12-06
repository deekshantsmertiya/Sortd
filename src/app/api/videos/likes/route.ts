import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getInstagramLikes } from "@/lib/instagramGraph";

export const dynamic = "force-dynamic";

const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
type LikeDoc = { _id: string; count: number; updatedAt: Date };

/**
 * GET /api/videos/likes?v=id1:igShortcode,id2:
 * → { likes: { id1: { site, instagram } }, siteLikesEnabled }
 */
export async function GET(req: Request) {
  const pairs = (new URL(req.url).searchParams.get("v") || "").split(",").slice(0, 100)
    .map((p) => p.split(":")).filter(([id, code]) => ID_RE.test(id || "") && (!code || ID_RE.test(code)));
  const ids = pairs.map(([id]) => id);

  const [db, ig] = await Promise.all([getDb().catch(() => null), getInstagramLikes()]);
  const site = new Map<string, number>();
  if (db && ids.length) {
    try {
      const docs = await db.collection<LikeDoc>("video_likes").find({ _id: { $in: ids } }).toArray();
      docs.forEach((d) => site.set(d._id, d.count));
    } catch (err) { console.error("Like read failed:", err); }
  }
  const likes: Record<string, { site: number; instagram: number | null }> = {};
  for (const [id, code] of pairs) likes[id] = { site: site.get(id) || 0, instagram: code && ig.has(code) ? ig.get(code)! : null };
  return NextResponse.json({ likes, siteLikesEnabled: !!db });
}

/** POST { id, action: "like" | "unlike" } → { site } */
export async function POST(req: Request) {
  let body: { id?: string; action?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const { id, action } = body;
  if (!id || !ID_RE.test(id) || (action !== "like" && action !== "unlike")) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const db = await getDb().catch(() => null);
  if (!db) return NextResponse.json({ error: "Likes database is not configured" }, { status: 503 });
  const col = db.collection<LikeDoc>("video_likes");
  try {
    const doc = action === "like"
      ? await col.findOneAndUpdate({ _id: id }, { $inc: { count: 1 }, $set: { updatedAt: new Date() } }, { upsert: true, returnDocument: "after" })
      : await col.findOneAndUpdate({ _id: id, count: { $gt: 0 } }, { $inc: { count: -1 }, $set: { updatedAt: new Date() } }, { returnDocument: "after" });
    const count = doc?.count ?? (await col.findOne({ _id: id }))?.count ?? 0;
    return NextResponse.json({ site: count });
  } catch (err) {
    console.error("Like write failed:", err);
    return NextResponse.json({ error: "Could not save like" }, { status: 500 });
  }
}
