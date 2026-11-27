import { Router } from "express";
import { offerController } from "./offer.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { authorizeRoles } from "../../middleware/rbac.middleware";

const router = Router();

router.use(authenticate);

// Restricted to Super Admin, Admin, and HR Managers
router.get(
  "/",
  authorizeRoles("admin", "hr_manager", "hr", "super_admin", "department_head"),
  offerController.getOffers
);

router.get(
  "/:id",
  authorizeRoles("admin", "hr_manager", "hr", "super_admin", "department_head"),
  offerController.getOfferById
);

router.post(
  "/",
  authorizeRoles("admin", "hr_manager", "hr", "super_admin"),
  offerController.createOffer
);

router.patch(
  "/:id/status",
  authorizeRoles("admin", "hr_manager", "hr", "super_admin"),
  offerController.updateOfferStatus
);

router.delete(
  "/:id",
  authorizeRoles("admin", "hr_manager", "super_admin"),
  offerController.deleteOffer
);

export const offerRoutes = router;
