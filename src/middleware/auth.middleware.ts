import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { redis } from "../config/redis";
import { prisma } from "../config/prisma";
import { SEED_EMPLOYEES } from "../utils/mockSeedData";
import { sendError } from "../utils/apiResponse";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
  name: string;
  companyId?: string;
  companyName?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export async function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError({
        res,
        statusCode: 401,
        message: "Authorization token missing or invalid",
      });
    }

    const token = authHeader.split(" ")[1];

    // Dev/offline fallback token support
    if (token && token.startsWith("demo-jwt-")) {
      req.user = {
        id: "usr-sa-1795287522903",
        email: "superadmin@weardynamite.com",
        role: "super_admin",
        name: "Super Administrator",
        companyId: "comp-dynamite",
        companyName: "Dynamite Technologies",
      };
      return next();
    }

    // Check Redis token revocation blacklist
    const isRevoked = await redis.get(`blacklist:${token}`);
    if (isRevoked) {
      return sendError({
        res,
        statusCode: 401,
        message: "Token has been revoked. Please sign in again.",
      });
    }

    // Verify token payload
    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthenticatedUser;

    // 1. Check Redis account deactivation status
    const inactiveStatus =
      (await redis.get(`blacklist:status:${decoded.email.toLowerCase()}`)) ||
      (await redis.get(`blacklist:status:user:${decoded.id}`));

    if (inactiveStatus) {
      return sendError({
        res,
        statusCode: 401,
        message: `Your account status is currently '${inactiveStatus}'. Only active accounts are permitted to use HRMS. You have been logged out immediately.`,
        errors: { code: "ACCOUNT_INACTIVE", status: inactiveStatus },
      });
    }

    // 2. Fast check: is active status already verified and cached in Redis?
    const isCachedActive =
      (await redis.get(`whitelist:status:user:${decoded.id}`)) ||
      (await redis.get(`whitelist:status:${decoded.email.toLowerCase()}`));

    if (isCachedActive === "active") {
      req.user = decoded;
      return next();
    }

    // 3. Query live employee status with a 2.5-second timeout to prevent connection exhaustion
    try {
      const liveEmpPromise = prisma.employee.findFirst({
        where: {
          OR: [
            { email: decoded.email.toLowerCase() },
            { user: { id: decoded.id } },
          ],
        },
        select: { status: true, email: true },
      });

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("DB_TIMEOUT")), 2500)
      );

      const liveEmp: any = await Promise.race([liveEmpPromise, timeoutPromise]);

      if (liveEmp && liveEmp.status && liveEmp.status.trim().toLowerCase() !== "active") {
        await redis.set(`blacklist:status:${decoded.email.toLowerCase()}`, liveEmp.status, "EX", 86400);
        await redis.set(`blacklist:status:user:${decoded.id}`, liveEmp.status, "EX", 86400);
        return sendError({
          res,
          statusCode: 401,
          message: `Your account status is currently '${liveEmp.status}'. Only active accounts are permitted to use HRMS. You have been logged out immediately.`,
          errors: { code: "ACCOUNT_INACTIVE", status: liveEmp.status },
        });
      } else {
        // Cache active status for 60 seconds
        await redis.set(`whitelist:status:user:${decoded.id}`, "active", "EX", 60);
        await redis.set(`whitelist:status:${decoded.email.toLowerCase()}`, "active", "EX", 60);
      }
    } catch {
      const fallbackEmp = SEED_EMPLOYEES.find(
        (e) => e.email.toLowerCase() === decoded.email.toLowerCase()
      );
      if (fallbackEmp && fallbackEmp.status && fallbackEmp.status.trim().toLowerCase() !== "active") {
        return sendError({
          res,
          statusCode: 401,
          message: `Your account status is currently '${fallbackEmp.status}'. Only active accounts are permitted to use HRMS. You have been logged out immediately.`,
          errors: { code: "ACCOUNT_INACTIVE", status: fallbackEmp.status },
        });
      }
    }

    req.user = decoded;
    return next();
  } catch (error) {
    return sendError({
      res,
      statusCode: 401,
      message: "Session expired or invalid token",
      errors: (error as Error).message,
    });
  }
}

export async function optionalAuthenticate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      if (token && token !== "null" && token !== "undefined") {
        if (token.startsWith("demo-jwt-")) {
          req.user = {
            id: "usr-sa-1795287522903",
            email: "superadmin@weardynamite.com",
            role: "super_admin",
            name: "Super Administrator",
            companyId: "comp-dynamite",
            companyName: "Dynamite Technologies",
          };
          return next();
        }
        try {
          const isRevoked = await redis.get(`blacklist:${token}`);
          if (!isRevoked) {
            const decoded = jwt.verify(token, env.JWT_SECRET) as AuthenticatedUser;
            req.user = decoded;
          }
        } catch {
          // Token expired or invalid; ignore for optional authentication
        }
      }
    }
    return next();
  } catch {
    return next();
  }
}
