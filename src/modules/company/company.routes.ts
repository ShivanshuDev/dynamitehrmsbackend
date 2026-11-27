import { Router } from "express";
import { companyController } from "./company.controller";
import { authenticate, optionalAuthenticate } from "../../middleware/auth.middleware";

const router = Router();

// Public / Authenticated read endpoint
router.get("/current", companyController.getCurrent);
router.get("/list", companyController.getAll);

// Company registration: open for enterprise onboarding from Login Page / Portal
// Provisions Super Admin credentials and official 5-page dossier
router.post(
  "/register",
  optionalAuthenticate,
  companyController.register
);

// Enterprise details update
router.put("/:id", companyController.update);

// Branch management endpoints
router.post("/:id/branches", companyController.addBranch);
router.put("/:id/branches/:branchId", companyController.updateBranch);
router.delete("/:id/branches/:branchId", companyController.deleteBranch);

// Single Super Admin Transfer & Succession Governance
router.post(
  "/transfer-super-admin",
  authenticate,
  companyController.transferSuperAdmin
);

export const companyRoutes = router;
