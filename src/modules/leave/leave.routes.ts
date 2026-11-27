import { Router } from "express";
import { leaveController } from "./leave.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { authorizeRoles } from "../../middleware/rbac.middleware";

const router = Router();

router.use(authenticate);

router.get("/balances", leaveController.getBalances);
router.get("/requests", leaveController.getRequests);
router.post("/apply", leaveController.applyLeave);

// Manager approval workflows
router.post(
  "/:id/approve",
  authorizeRoles("admin", "hr_manager"),
  leaveController.approveLeave
);
router.put(
  "/:id/approve",
  authorizeRoles("admin", "hr_manager"),
  leaveController.approveLeave
);

router.post(
  "/:id/reject",
  authorizeRoles("admin", "hr_manager"),
  leaveController.rejectLeave
);
router.put(
  "/:id/reject",
  authorizeRoles("admin", "hr_manager"),
  leaveController.rejectLeave
);

export const leaveRoutes = router;
