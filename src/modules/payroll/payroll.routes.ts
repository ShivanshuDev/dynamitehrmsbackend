import { Router } from "express";
import { payrollController } from "./payroll.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { authorizeRoles } from "../../middleware/rbac.middleware";

const router = Router();

router.use(authenticate);

router.get("/summary", payrollController.getSummary);
router.get("/slips", payrollController.getSalarySlips);
router.get("/slips/:id", payrollController.getSlipById);

// Monthly batch payroll generation restricted to Admin & HR Manager
router.post(
  "/generate",
  authorizeRoles("admin", "hr_manager"),
  payrollController.generatePayroll
);

export const payrollRoutes = router;
