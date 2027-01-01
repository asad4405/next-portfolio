import { MongoClient } from "mongodb";

interface MongoClientCache {
  client: MongoClient | null;
  promise: Promise<MongoClient> | null;
}

declare global {
  var mongoClientCache: MongoClientCache | undefined;
}

const cached: MongoClientCache = globalThis.mongoClientCache ?? {
  client: null,
  promise: null,
};

globalThis.mongoClientCache = cached;

export function getMongoClient(): MongoClient {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI is not defined. Please add it to your .env or .env.local file."
    );
  }

  if (!cached.client) {
    cached.client = new MongoClient(uri);
  }

  return cached.client;
}

export function getMongoDb() {
  const dbName = process.env.MONGODB_DB_NAME || "next-portfolio";
  return getMongoClient().db(dbName);
}

export async function connectMongoClient(): Promise<MongoClient> {
  const client = getMongoClient();
  if (!cached.promise) {
    cached.promise = client.connect().catch((error) => {
      cached.promise = null;
      throw error;
    });
  }
  return cached.promise;
}
