import { Request, Response } from "express";
import { leaveService } from "./leave.service";
import { sendSuccess, sendError } from "../../utils/apiResponse";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";

export class LeaveController {
  async getBalances(req: AuthenticatedRequest, res: Response) {
    try {
      const employeeId = req.query.employeeId as string | undefined;
      const balances = await leaveService.getBalances(employeeId);
      return sendSuccess({
        res,
        data: balances,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to fetch leave balances",
      });
    }
  }

  async getRequests(req: Request, res: Response) {
    try {
      const status = req.query.status as string | undefined;
      const requests = await leaveService.getLeaveRequests(status);
      return sendSuccess({
        res,
        data: requests,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to fetch leave requests",
      });
    }
  }

  async applyLeave(req: AuthenticatedRequest, res: Response) {
    try {
      const data = {
        employeeId: req.body.employeeId || req.user?.id || "emp-001",
        leaveType: req.body.leaveType,
        startDate: req.body.startDate,
        endDate: req.body.endDate,
        totalDays: req.body.totalDays || 1,
        reason: req.body.reason,
      };

      const result = await leaveService.applyLeave(data);
      return sendSuccess({
        res,
        statusCode: 201,
        message: "Leave application submitted for manager approval",
        data: result,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to submit leave request",
      });
    }
  }

  async approveLeave(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const { comments } = req.body;
      const result = await leaveService.approveLeave(id, comments, req.user?.email);
      return sendSuccess({
        res,
        message: "Leave application approved",
        data: result,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to approve leave",
      });
    }
  }

  async rejectLeave(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const { comments } = req.body;
      const result = await leaveService.rejectLeave(id, comments, req.user?.email);
      return sendSuccess({
        res,
        message: "Leave application rejected",
        data: result,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to reject leave",
      });
    }
  }
}

export const leaveController = new LeaveController();
