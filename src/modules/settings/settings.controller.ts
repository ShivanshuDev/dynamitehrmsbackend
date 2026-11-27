import { Request, Response } from "express";
import { settingsService } from "./settings.service";
import { sendSuccess, sendError } from "../../utils/apiResponse";

export class SettingsController {
  async getCompanySettings(_req: Request, res: Response) {
    try {
      const settings = await settingsService.getCompanySettings();
      return sendSuccess({
        res,
        data: settings,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to load company profile",
      });
    }
  }

  async updateCompanySettings(req: Request, res: Response) {
    try {
      const updated = await settingsService.updateCompanySettings(req.body);
      return sendSuccess({
        res,
        message: "Company settings updated successfully",
        data: updated,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to update company settings",
      });
    }
  }

  async getSecuritySettings(_req: Request, res: Response) {
    try {
      const security = await settingsService.getSecuritySettings();
      return sendSuccess({
        res,
        data: security,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to load security policies",
      });
    }
  }

  async updateSecuritySettings(req: Request, res: Response) {
    try {
      const updated = await settingsService.updateSecuritySettings(req.body);
      return sendSuccess({
        res,
        message: "Security configurations updated",
        data: updated,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to update security settings",
      });
    }
  }

  async getAuditLogs(req: Request, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string, 10) || 20;
      const logs = await settingsService.getAuditLogs(limit);
      return sendSuccess({
        res,
        data: logs,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to load audit trail from MongoDB",
      });
    }
  }

  async getAnnouncements(_req: Request, res: Response) {
    try {
      const bulletins = await settingsService.getAnnouncements();
      return sendSuccess({
        res,
        data: bulletins,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to load announcements from MongoDB",
      });
    }
  }

  async getDocuments(req: Request, res: Response) {
    try {
      const employeeId = (req.params.employeeId as string) || "emp-001";
      const docs = await settingsService.getEmployeeDocuments(employeeId);
      return sendSuccess({
        res,
        data: docs,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to load document vault",
      });
    }
  }

  async getRolesConfig(_req: Request, res: Response) {
    try {
      const roles = await settingsService.getRolesConfig();
      return sendSuccess({
        res,
        data: roles,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to load roles and RBAC configurations",
      });
    }
  }
}

export const settingsController = new SettingsController();
