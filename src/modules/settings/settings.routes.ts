import { Router } from "express";
import { settingsController } from "./settings.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { authorizeRoles } from "../../middleware/rbac.middleware";

const router = Router();

router.use(authenticate);

router.get("/company", settingsController.getCompanySettings);
router.put(
  "/company",
  authorizeRoles("admin"),
  settingsController.updateCompanySettings
);

router.get("/security", settingsController.getSecuritySettings);
router.put(
  "/security",
  authorizeRoles("admin"),
  settingsController.updateSecuritySettings
);

router.get("/audit-logs", authorizeRoles("admin"), settingsController.getAuditLogs);
router.get("/roles", settingsController.getRolesConfig);
router.get("/announcements", settingsController.getAnnouncements);
router.get("/documents/:employeeId", settingsController.getDocuments);

export const settingsRoutes = router;
