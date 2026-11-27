import mongoose from "mongoose";
import { env } from "./env";

export async function connectMongo(): Promise<boolean> {
  try {
    mongoose.set("strictQuery", true);
    mongoose.set("bufferCommands", false);
    mongoose.set("bufferTimeoutMS", 2000);
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log("✔ [MongoDB] Connected to NoSQL document store");
    return true;
  } catch (error) {
    mongoose.set("bufferCommands", false);
    console.warn("⚠ [MongoDB] Could not connect to MongoDB server. Falling back to zero-blocking in-memory store.");
    return false;
  }
}
