import { Router, Response, NextFunction } from "express";
import { permissionsController } from "./permissions.controller";
import { authenticate, AuthenticatedRequest } from "../../middleware/auth.middleware";
import { sendError } from "../../utils/apiResponse";

const router = Router();

router.use(authenticate);

// Middleware: Strict access restriction to Super Admin, Admin, CEO, Director
function requireTopLevelAuthority(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const role = (req.user?.role || "").toLowerCase();
  const name = (req.user?.name || "").toLowerCase();

  const isAuthorized =
    role === "super_admin" ||
    role === "admin" ||
    name.includes("super admin") ||
    name.includes("admin") ||
    name.includes("ceo") ||
    name.includes("director");

  if (!isAuthorized) {
    return sendError({
      res,
      statusCode: 403,
      message: "Access Denied: The Permissions Governance Center is accessible exclusively to Super Admin, Admin, CEO, and Directors.",
    });
  }

  return next();
}

router.get("/", requireTopLevelAuthority, permissionsController.getPermissions);
router.put("/", requireTopLevelAuthority, permissionsController.updatePermissions);

export const permissionsRoutes = router;
