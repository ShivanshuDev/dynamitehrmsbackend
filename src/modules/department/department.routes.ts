import { Router } from "express";
import { departmentController } from "./department.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { authorizeRoles } from "../../middleware/rbac.middleware";
import { validateRequest } from "../../middleware/validate.middleware";
import {
  CreateDepartmentSchema,
  UpdateDepartmentSchema,
} from "./department.validation";

const router = Router();

router.use(authenticate);

router.get("/", departmentController.getDepartments);
router.get("/:id", departmentController.getDepartmentById);

router.post(
  "/",
  authorizeRoles("admin", "hr_manager"),
  validateRequest(CreateDepartmentSchema),
  departmentController.createDepartment
);

router.put(
  "/:id",
  authorizeRoles("admin", "hr_manager"),
  validateRequest(UpdateDepartmentSchema),
  departmentController.updateDepartment
);

router.delete(
  "/:id",
  authorizeRoles("admin"),
  departmentController.deleteDepartment
);

export const departmentRoutes = router;
