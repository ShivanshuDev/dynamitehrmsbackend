import { Request, Response } from "express";
import { attendanceService } from "./attendance.service";
import { sendSuccess, sendError } from "../../utils/apiResponse";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";

export class AttendanceController {
  async getLogs(req: AuthenticatedRequest, res: Response) {
    try {
      const date = req.query.date as string | undefined;
      const department = req.query.department as string | undefined;
      const status = req.query.status as string | undefined;
      const search = req.query.search as string | undefined;
      const employeeId = req.query.employeeId as string | undefined;
      const companyId = req.user?.companyId || (req.query.companyId as string) || "comp-001";

      const logs = await attendanceService.getAttendanceLogs({
        date,
        department,
        status,
        search,
        employeeId,
        companyId,
      });
      return sendSuccess({
        res,
        data: logs,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to fetch attendance records",
      });
    }
  }

  async getEmployeeStats(req: AuthenticatedRequest, res: Response) {
    try {
      const paramId = Array.isArray(req.params.employeeId) ? req.params.employeeId[0] : req.params.employeeId;
      const employeeId = paramId || req.user?.id || "emp-001";
      const month = req.query.month as string | undefined;
      const year = req.query.year ? parseInt(req.query.year as string, 10) : undefined;
      const summary = await attendanceService.getEmployeeAttendanceStats(employeeId, month, year);
      return sendSuccess({
        res,
        data: summary,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to load employee attendance summary",
      });
    }
  }

  async getStats(req: AuthenticatedRequest, res: Response) {
    try {
      const companyId = req.user?.companyId || (req.query.companyId as string) || "comp-001";
      const stats = await attendanceService.getAttendanceStats(companyId);
      return sendSuccess({
        res,
        data: stats,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to load attendance metrics",
      });
    }
  }

  async punchIn(req: AuthenticatedRequest, res: Response) {
    try {
      const employeeId = req.body.employeeId || req.user?.id || "emp-001";
      const workMode = req.body.workMode || "office";
      const ip = req.ip || "127.0.0.1";

      const record = await attendanceService.punchIn(employeeId, workMode, ip);
      return sendSuccess({
        res,
        message: "Shift clocked in successfully",
        data: record,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to punch in",
      });
    }
  }

  async punchOut(req: AuthenticatedRequest, res: Response) {
    try {
      const employeeId = req.body.employeeId || req.user?.id || "emp-001";
      const record = await attendanceService.punchOut(employeeId);
      return sendSuccess({
        res,
        message: "Shift clocked out successfully",
        data: record,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to punch out",
      });
    }
  }

  async getActivePunch(req: AuthenticatedRequest, res: Response) {
    try {
      const employeeId = (req.query.employeeId as string) || req.user?.id || "emp-001";
      const status = await attendanceService.getActivePunch(employeeId);
      return sendSuccess({
        res,
        data: status,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to fetch active punch status",
      });
    }
  }
}

export const attendanceController = new AttendanceController();
