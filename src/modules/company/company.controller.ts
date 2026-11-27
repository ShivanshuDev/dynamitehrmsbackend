import { Request, Response } from "express";
import { companyService } from "./company.service";
import { sendSuccess, sendError } from "../../utils/apiResponse";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";

export class CompanyController {
  async register(req: AuthenticatedRequest, res: Response) {
    try {
      const operatorEmail = req.user?.email || req.body?.email || "admin@weardynamite.com";
      const operatorRole = req.user?.role || "admin";

      const result = await companyService.registerCompany(req.body, operatorEmail, operatorRole);
      return sendSuccess({
        res,
        statusCode: 201,
        message: "Enterprise company successfully registered and Super Admin provisioned.",
        data: result,
      });
    } catch (error) {
      return sendError({
        res,
        statusCode: 400,
        message: (error as Error).message || "Failed to register enterprise company",
      });
    }
  }

  async getCurrent(req: Request, res: Response) {
    try {
      const company = await companyService.getCurrentCompany();
      return sendSuccess({
        res,
        message: "Company profile retrieved successfully",
        data: company,
      });
    } catch (error) {
      return sendError({
        res,
        statusCode: 500,
        message: "Failed to fetch company profile",
      });
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const companies = await companyService.getAllCompanies();
      return sendSuccess({
        res,
        message: "Companies retrieved successfully",
        data: companies,
      });
    } catch (error) {
      return sendError({
        res,
        statusCode: 500,
        message: "Failed to fetch companies list",
      });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = String(req.params.id);
      const company = await companyService.updateCompany(id, req.body);
      return sendSuccess({
        res,
        message: "Enterprise details successfully updated in database",
        data: company,
      });
    } catch (error: any) {
      return sendError({
        res,
        statusCode: 400,
        message: error.message || "Failed to update enterprise details",
      });
    }
  }

  async addBranch(req: Request, res: Response) {
    try {
      const id = String(req.params.id);
      const result = await companyService.addBranch(id, req.body);
      return sendSuccess({
        res,
        statusCode: 201,
        message: "Branch successfully registered for enterprise in database",
        data: result,
      });
    } catch (error: any) {
      return sendError({
        res,
        statusCode: 400,
        message: error.message || "Failed to add branch to enterprise",
      });
    }
  }

  async updateBranch(req: Request, res: Response) {
    try {
      const id = String(req.params.id);
      const branchId = String(req.params.branchId);
      const result = await companyService.updateBranch(id, branchId, req.body);
      return sendSuccess({
        res,
        message: "Branch details successfully updated in database",
        data: result,
      });
    } catch (error: any) {
      return sendError({
        res,
        statusCode: 400,
        message: error.message || "Failed to update branch details",
      });
    }
  }

  async deleteBranch(req: Request, res: Response) {
    try {
      const id = String(req.params.id);
      const branchId = String(req.params.branchId);
      const result = await companyService.deleteBranch(id, branchId);
      return sendSuccess({
        res,
        message: "Branch successfully removed from enterprise",
        data: result,
      });
    } catch (error: any) {
      return sendError({
        res,
        statusCode: 400,
        message: error.message || "Failed to delete branch",
      });
    }
  }

  async transferSuperAdmin(req: AuthenticatedRequest, res: Response) {
    try {
      const callerUserId = req.user?.id || "";
      const callerEmail = req.user?.email || "";
      const companyId = req.user?.companyId || "comp-001";
      const { targetEmployeeId, newRoleForCaller, newPostForCaller } = req.body;

      if (!targetEmployeeId) {
        return sendError({
          res,
          statusCode: 400,
          message: "targetEmployeeId is required to transfer Super Admin role.",
        });
      }

      const result = await companyService.transferSuperAdmin({
        callerUserId,
        callerEmail,
        companyId,
        targetEmployeeId,
        newRoleForCaller,
        newPostForCaller,
      });

      return sendSuccess({
        res,
        message: result.message,
        data: result,
      });
    } catch (error: any) {
      return sendError({
        res,
        statusCode: 400,
        message: error.message || "Failed to transfer Super Admin role",
      });
    }
  }
}

export const companyController = new CompanyController();
