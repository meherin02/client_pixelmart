import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required by Better Auth.");

const globalMongo = globalThis as typeof globalThis & { pixelMartMongo?: MongoClient };
export const authMongoClient = globalMongo.pixelMartMongo ?? new MongoClient(uri);
if (process.env.NODE_ENV !== "production") globalMongo.pixelMartMongo = authMongoClient;

