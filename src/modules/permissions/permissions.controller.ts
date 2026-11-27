import { Response } from "express";
import { permissionsService } from "./permissions.service";
import { sendSuccess, sendError } from "../../utils/apiResponse";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";

export class PermissionsController {
  private isTopLevelAuthority(req: AuthenticatedRequest): boolean {
    const role = (req.user?.role || "").toLowerCase();
    const desig = (req.user?.name || "").toLowerCase(); // Check role or executive title

    return (
      role === "super_admin" ||
      role === "admin" ||
      desig.includes("super admin") ||
      desig.includes("admin") ||
      desig.includes("ceo") ||
      desig.includes("director")
    );
  }

  async getPermissions(req: AuthenticatedRequest, res: Response) {
    try {
      const companyId = req.user?.companyId || "comp-001";
      const permissions = await permissionsService.getPermissions(companyId);
      return sendSuccess({
        res,
        message: "Permissions matrix retrieved successfully",
        data: permissions,
      });
    } catch (error: any) {
      return sendError({
        res,
        statusCode: 500,
        message: error.message || "Failed to load permissions matrix",
      });
    }
  }

  async updatePermissions(req: AuthenticatedRequest, res: Response) {
    try {
      const companyId = req.user?.companyId || "comp-001";
      const operatorEmail = req.user?.email || "superadmin@weardynamite.com";
      const operatorRole = req.user?.role || "admin";

      const updated = await permissionsService.updatePermissions({
        companyId,
        roles: req.body.roles,
        overrides: req.body.overrides,
        operatorEmail,
        operatorRole,
      });

      return sendSuccess({
        res,
        message: "Permissions matrix successfully updated and cached.",
        data: updated,
      });
    } catch (error: any) {
      return sendError({
        res,
        statusCode: 400,
        message: error.message || "Failed to update permissions",
      });
    }
  }
}

export const permissionsController = new PermissionsController();
