import { Router } from "express";
import { employeeController } from "./employee.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { authorizeRoles } from "../../middleware/rbac.middleware";
import { validateRequest } from "../../middleware/validate.middleware";
import {
  CreateEmployeeSchema,
  UpdateEmployeeSchema,
  UpdateStatusSchema,
  BulkDeleteSchema,
} from "./employee.validation";

const router = Router();

router.use(authenticate);

router.get("/", employeeController.getEmployees);
router.get("/:id", employeeController.getEmployeeById);

// Status change restricted to Admin, HR Manager, and Department Head / Manager
router.patch(
  "/:id/status",
  authorizeRoles("admin", "hr_manager", "department_head", "manager", "hr"),
  validateRequest(UpdateStatusSchema),
  employeeController.updateStatus
);

// Initial login password generation restricted to HR Manager, Admin, and Super Admin
router.post(
  "/:id/set-password",
  authorizeRoles("admin", "hr_manager", "super_admin"),
  employeeController.setPassword
);

// Write operations restricted to Admin, HR Manager, HR, and Super Admin
router.post(
  "/",
  authorizeRoles("admin", "hr_manager", "hr", "super_admin"),
  validateRequest(CreateEmployeeSchema),
  employeeController.createEmployee
);

router.put(
  "/:id",
  authorizeRoles("admin", "hr_manager", "department_head", "manager", "hr", "super_admin"),
  validateRequest(UpdateEmployeeSchema),
  employeeController.updateEmployee
);

router.delete(
  "/:id",
  authorizeRoles("admin", "hr_manager", "super_admin"),
  employeeController.deleteEmployee
);

router.post(
  "/bulk-delete",
  authorizeRoles("admin", "hr_manager", "super_admin"),
  validateRequest(BulkDeleteSchema),
  employeeController.bulkDelete
);

export const employeeRoutes = router;
