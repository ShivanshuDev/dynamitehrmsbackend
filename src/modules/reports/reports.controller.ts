import { Request, Response } from "express";
import { reportsService } from "./reports.service";
import { sendSuccess, sendError } from "../../utils/apiResponse";

export class ReportsController {
  async getOverviewMetrics(_req: Request, res: Response) {
    try {
      const metrics = await reportsService.getOverviewMetrics();
      return sendSuccess({
        res,
        data: metrics,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to load report metrics",
      });
    }
  }

  async getReportData(req: Request, res: Response) {
    try {
      const category = (req.query.category as string) || "headcount_department";
      const data = await reportsService.getReportData(category);
      return sendSuccess({
        res,
        data,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to generate report dataset",
      });
    }
  }
}

export const reportsController = new ReportsController();
