import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./auth.middleware";
import { sendError } from "../utils/apiResponse";

export function authorizeRoles(...allowedRoles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendError({
        res,
        statusCode: 401,
        message: "Unauthenticated user",
      });
    }

    // Super Admin has universal full access across all operations
    if (req.user.role === "super_admin") {
      return next();
    }

    const userRole = req.user.role;
    const isAllowed =
      allowedRoles.includes(userRole) ||
      (allowedRoles.includes("hr_manager") && userRole === "hr") ||
      (allowedRoles.includes("hr") && userRole === "hr_manager") ||
      (allowedRoles.includes("department_head") && (userRole === "manager" || userRole === "head")) ||
      (allowedRoles.includes("manager") && userRole === "department_head") ||
      (allowedRoles.includes("admin") && ["ceo", "cto", "coo", "director", "board"].includes(userRole));

    if (!isAllowed) {
      return sendError({
        res,
        statusCode: 403,
        message: `Forbidden: role '${req.user.role}' lacks required permissions`,
      });
    }

    return next();
  };
}
