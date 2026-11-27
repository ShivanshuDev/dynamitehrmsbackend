import { Response } from "express";

export interface ApiResponseOptions<T> {
  res: Response;
  statusCode?: number;
  message?: string;
  data?: T;
  meta?: Record<string, unknown>;
}

export function sendSuccess<T>({
  res,
  statusCode = 200,
  message = "Operation successful",
  data,
  meta,
}: ApiResponseOptions<T>) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
}

export function sendError({
  res,
  statusCode = 500,
  message = "Internal server error",
  errors,
}: {
  res: Response;
  statusCode?: number;
  message?: string;
  errors?: unknown;
}) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}
