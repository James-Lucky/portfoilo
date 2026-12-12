import mongoose from "mongoose";
import { configureMongoDns } from "./mongo-dns.mjs";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env.local"
  );
}

interface MongooseGlobalCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as unknown as {
  mongooseCache?: MongooseGlobalCache;
};

const cached: MongooseGlobalCache = globalForMongoose.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!globalForMongoose.mongooseCache) {
  globalForMongoose.mongooseCache = cached;
}

async function openDatabase(uri: string) {
  for (let attempt = 0; ; attempt++) {
    configureMongoDns();
    try {
      return await mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 12000 });
    } catch (error) {
      const transient = error instanceof Error &&
        /query(Srv|Txt) (ECONNREFUSED|ETIMEOUT|EAI_AGAIN|ESERVFAIL)/.test(error.message);
      if (!transient || attempt >= 2) throw error;
      await new Promise(resolve => setTimeout(resolve, 350 * (attempt + 1)));
    }
  }
}

export async function connectToDatabase() {
  if (cached.conn) return cached.conn;
  if (!MONGODB_URI) throw new Error("Missing database configuration");
  cached.promise ??= openDatabase(MONGODB_URI).catch(error => {
    cached.promise = null;
    throw error;
  });
  cached.conn = await cached.promise;
  return cached.conn;
}
