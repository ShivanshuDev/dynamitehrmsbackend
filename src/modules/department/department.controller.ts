import { Request, Response } from "express";
import { departmentService } from "./department.service";
import { sendSuccess, sendError } from "../../utils/apiResponse";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";

export class DepartmentController {
  async getDepartments(req: AuthenticatedRequest, res: Response) {
    try {
      const companyId = req.user?.companyId || (req.query.companyId as string) || "comp-001";
      const depts = await departmentService.getDepartments(companyId);
      return sendSuccess({
        res,
        data: depts,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to fetch departments",
      });
    }
  }

  async getDepartmentById(req: Request, res: Response) {
    try {
      const dept = await departmentService.getDepartmentById(req.params.id as string);
      if (!dept) {
        return sendError({
          res,
          statusCode: 404,
          message: "Department not found",
        });
      }
      return sendSuccess({
        res,
        data: dept,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to load department details",
      });
    }
  }

  async createDepartment(req: AuthenticatedRequest, res: Response) {
    try {
      const created = await departmentService.createDepartment(req.body, req.user?.email);
      return sendSuccess({
        res,
        statusCode: 201,
        message: "Department established successfully",
        data: created,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to create department",
      });
    }
  }

  async updateDepartment(req: AuthenticatedRequest, res: Response) {
    try {
      const updated = await departmentService.updateDepartment(req.params.id as string, req.body, req.user?.email);
      return sendSuccess({
        res,
        message: "Department parameters updated successfully",
        data: updated,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to update department",
      });
    }
  }

  async deleteDepartment(req: AuthenticatedRequest, res: Response) {
    try {
      await departmentService.deleteDepartment(req.params.id as string, req.user?.email);
      return sendSuccess({
        res,
        message: "Department archived successfully",
      });
    } catch (error: any) {
      return sendError({
        res,
        statusCode: 400,
        message: error.message || "Failed to delete department",
      });
    }
  }
}

export const departmentController = new DepartmentController();
