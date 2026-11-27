// Global BigInt JSON serialization so 13-digit epoch BigInts serialize as numbers
(BigInt.prototype as unknown as { toJSON: () => number }).toJSON = function () {
  return Number(this);
};

import { createApp } from "./app";
import { env } from "./config/env";
import { connectPrisma } from "./config/prisma";
import { connectMongo } from "./config/mongo";

async function bootstrap() {
  console.log("\n=======================================================");
  console.log("🚀 Initializing Wear Dynamite HRMS Enterprise Backend");
  console.log("=======================================================\n");

  // Initialize Database Connections
  await connectPrisma();
  await connectMongo();

  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.log(`\n✔ Server successfully running on: http://localhost:${env.PORT}`);
    console.log(`✔ API Root: http://localhost:${env.PORT}${env.API_PREFIX}`);
    console.log(`✔ Health Check: http://localhost:${env.PORT}/api/health\n`);
  });

  const handleShutdown = async (signal: string) => {
    console.log(`\nReceived ${signal}. Gracefully shutting down...`);
    server.close(() => {
      console.log("HTTP server closed.");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => handleShutdown("SIGTERM"));
  process.on("SIGINT", () => handleShutdown("SIGINT"));
}

bootstrap().catch((err) => {
  console.error("Fatal error during backend bootstrap:", err);
  process.exit(1);
});
