import { Request, Response } from "express";
import { employeeService } from "./employee.service";
import { sendSuccess, sendError } from "../../utils/apiResponse";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";

export class EmployeeController {
  async getEmployees(req: AuthenticatedRequest, res: Response) {
    try {
      const search = (req.query.search as string) || "";
      const department = (req.query.department as string) || "";
      const status = (req.query.status as string) || "";
      const employmentType = (req.query.employmentType as string) || "";
      const companyId = req.user?.companyId || (req.query.companyId as string) || "comp-001";
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 10;

      const result = await employeeService.getEmployees({
        search,
        department,
        status,
        employmentType,
        companyId,
        page,
        limit,
      });

      return sendSuccess({
        res,
        data: result.items,
        meta: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to fetch employee directory",
      });
    }
  }

  async getEmployeeById(req: Request, res: Response) {
    try {
      const emp = await employeeService.getEmployeeById(req.params.id as string);
      if (!emp) {
        return sendError({
          res,
          statusCode: 404,
          message: "Employee record not found",
        });
      }
      return sendSuccess({
        res,
        data: emp,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to load employee details",
      });
    }
  }

  async createEmployee(req: AuthenticatedRequest, res: Response) {
    try {
      const companyId = req.user?.companyId || req.body.companyId || "comp-001";
      const companyName = req.user?.companyName || req.body.companyName || "Wear Dynamite Technologies";
      const emp = await employeeService.createEmployee(
        {
          ...req.body,
          companyId,
          companyName,
        },
        req.user?.email,
        req.user?.role
      );
      return sendSuccess({
        res,
        statusCode: 201,
        message: "Employee successfully onboarded",
        data: emp,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to create employee profile",
      });
    }
  }

  async updateEmployee(req: AuthenticatedRequest, res: Response) {
    try {
      const updated = await employeeService.updateEmployee(req.params.id as string, req.body, req.user?.email);
      return sendSuccess({
        res,
        message: "Employee profile updated successfully",
        data: updated,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to update employee details",
      });
    }
  }

  async updateStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const id = String(req.params.id);
      const { status } = req.body;
      const updated = await employeeService.updateEmployeeStatus(
        id,
        status,
        req.user?.email || "admin@weardynamite.com",
        req.user?.role || "admin"
      );

      if (!updated) {
        return sendError({
          res,
          statusCode: 404,
          message: "Employee not found",
        });
      }

      return sendSuccess({
        res,
        message: `Employee status successfully updated to '${status}'`,
        data: updated,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to update employee status",
      });
    }
  }

  async deleteEmployee(req: AuthenticatedRequest, res: Response) {
    try {
      await employeeService.deleteEmployee(req.params.id as string, req.user?.email);
      return sendSuccess({
        res,
        message: "Employee record archived successfully",
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to delete employee",
      });
    }
  }

  async bulkDelete(req: AuthenticatedRequest, res: Response) {
    try {
      const { ids } = req.body;
      const result = await employeeService.bulkDelete(ids, req.user?.email);
      return sendSuccess({
        res,
        message: `Archived ${result.count} employee records`,
        data: result,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to perform bulk delete",
      });
    }
  }

  async setPassword(req: AuthenticatedRequest, res: Response) {
    try {
      const id = String(req.params.id);
      const { password } = req.body;
      const operatorRole = req.user?.role || "employee";
      const operatorEmail = req.user?.email || "hr@weardynamite.com";

      // Only HR, Admin, or Super Admin can create/set employee passwords
      if (
        operatorRole !== "hr_manager" &&
        operatorRole !== "admin" &&
        operatorRole !== "super_admin"
      ) {
        return sendError({
          res,
          statusCode: 403,
          message: "Access Denied: Only HR Managers and Administrators can set initial employee credentials.",
        });
      }

      const result = await employeeService.setPasswordForEmployee(
        id,
        password,
        operatorEmail,
        operatorRole
      );

      return sendSuccess({
        res,
        message: result.message,
        data: result,
      });
    } catch (error: any) {
      return sendError({
        res,
        statusCode: 400,
        message: error.message || "Failed to set employee password",
      });
    }
  }
}

export const employeeController = new EmployeeController();
