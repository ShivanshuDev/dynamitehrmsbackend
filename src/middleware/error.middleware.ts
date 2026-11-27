import { Request, Response, NextFunction } from "express";
import { sendError } from "../utils/apiResponse";

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction) {
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);

  const statusCode = (err as any).statusCode || 500;
  const message = err.message || "Internal server error";

  return sendError({
    res,
    statusCode,
    message,
    errors: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
}
