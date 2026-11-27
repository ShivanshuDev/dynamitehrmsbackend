import { Router } from "express";
import { reportsController } from "./reports.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();

router.use(authenticate);

router.get("/metrics", reportsController.getOverviewMetrics);
router.get("/kpis", reportsController.getOverviewMetrics);
router.get("/data", reportsController.getReportData);

export const reportsRoutes = router;
