import { Request, Response } from "express";
import { payrollService } from "./payroll.service";
import { sendSuccess, sendError } from "../../utils/apiResponse";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";

export class PayrollController {
  async getSummary(req: Request, res: Response) {
    try {
      const month = (req.query.month as string) || "November";
      const year = parseInt(req.query.year as string, 10) || 2026;
      const summary = await payrollService.getPayrollSummary(month, year);
      return sendSuccess({
        res,
        data: summary,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to fetch payroll summary",
      });
    }
  }

  async getSalarySlips(req: AuthenticatedRequest, res: Response) {
    try {
      const employeeId = req.query.employeeId as string | undefined;
      const month = req.query.month as string | undefined;
      const year = req.query.year ? parseInt(req.query.year as string, 10) : undefined;

      const slips = await payrollService.getSalarySlips(employeeId, month, year);
      return sendSuccess({
        res,
        data: slips,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to fetch salary slips",
      });
    }
  }

  async getSlipById(req: Request, res: Response) {
    try {
      const slip = await payrollService.getSlipById(req.params.id as string);
      if (!slip) {
        return sendError({
          res,
          statusCode: 404,
          message: "Salary slip not found",
        });
      }
      return sendSuccess({
        res,
        data: slip,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to load salary slip",
      });
    }
  }

  async generatePayroll(req: AuthenticatedRequest, res: Response) {
    try {
      const month = req.body.month || "November";
      const year = req.body.year || 2026;
      const result = await payrollService.generateMonthlyPayroll(month, year, req.user?.email);
      return sendSuccess({
        res,
        statusCode: 201,
        message: result.message,
        data: result,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to generate monthly payroll",
      });
    }
  }
}

export const payrollController = new PayrollController();
