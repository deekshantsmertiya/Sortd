import { MongoClient, type Db } from "mongodb";

/** Shared MongoDB connection (reused across hot reloads and requests). Null when MONGODB_URI isn't set. */
const g = globalThis as unknown as { _sortdMongo?: Promise<MongoClient> };

export async function getDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  if (!g._sortdMongo) g._sortdMongo = new MongoClient(uri).connect().catch((e) => { g._sortdMongo = undefined; throw e; });
  const client = await g._sortdMongo;
  return client.db(process.env.MONGODB_DB || "sortd");
}
