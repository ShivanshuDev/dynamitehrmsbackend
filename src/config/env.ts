import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  API_PREFIX: z.string().default("/api/v1"),
  DATABASE_URL: z.string().default("postgresql://postgres:postgres@localhost:5432/wear_dynamite_hrms?schema=public"),
  MONGODB_URI: z.string().default("mongodb://localhost:27017/wear_dynamite_hrms"),
  REDIS_URL: z.string().default("redis://localhost:6379"),
  JWT_SECRET: z.string().default("wear_dynamite_super_secret_jwt_key_2026_enterprise_hrms"),
  JWT_EXPIRES_IN: z.string().default("1d"),
  JWT_REFRESH_SECRET: z.string().default("wear_dynamite_refresh_secret_key_2026_secure"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  CLIENT_ORIGIN: z.string().default("http://localhost:3000"),
});

export const env = envSchema.parse(process.env);
