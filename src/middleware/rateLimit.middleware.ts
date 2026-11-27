import { Request, Response, NextFunction } from "express";
import { redis } from "../config/redis";
import { sendError } from "../utils/apiResponse";

export function rateLimiter({
  windowSeconds = 60,
  maxRequests = 100,
  keyPrefix = "rl",
}: {
  windowSeconds?: number;
  maxRequests?: number;
  keyPrefix?: string;
} = {}) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ip = req.ip || req.socket.remoteAddress || "127.0.0.1";
      const key = `${keyPrefix}:${ip}`;

      const requests = await redis.incr(key);
      if (requests === 1) {
        await redis.expire(key, windowSeconds);
      }

      if (requests > maxRequests) {
        return sendError({
          res,
          statusCode: 429,
          message: "Too many requests. Please slow down.",
        });
      }

      return next();
    } catch {
      // In case of unexpected redis failure, do not block traffic
      return next();
    }
  };
}
