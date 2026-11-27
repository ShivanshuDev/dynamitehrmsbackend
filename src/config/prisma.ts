import { PrismaClient } from "@prisma/client";

// Global BigInt JSON serialization so 13-digit epoch BigInts serialize as numbers
if (!(BigInt.prototype as any).toJSON) {
  (BigInt.prototype as any).toJSON = function () {
    return Number(this);
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma =
  global.__prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  global.__prisma = prisma;
}

export async function connectPrisma(): Promise<boolean> {
  try {
    await prisma.$connect();
    console.log("✔ [PostgreSQL] Connected to relational database via Prisma");
    return true;
  } catch (error) {
    console.warn("⚠ [PostgreSQL] Could not connect to PostgreSQL server. Running in simulated fallback mode.");
    return false;
  }
}
