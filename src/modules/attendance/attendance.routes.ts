import { Router } from "express";
import { attendanceController } from "./attendance.controller";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();

router.use(authenticate);

router.get("/logs", attendanceController.getLogs);
router.get("/stats", attendanceController.getStats);
router.get("/employee/:employeeId", attendanceController.getEmployeeStats);
router.get("/active", attendanceController.getActivePunch);
router.post("/punch-in", attendanceController.punchIn);
router.post("/punch-out", attendanceController.punchOut);

export const attendanceRoutes = router;
