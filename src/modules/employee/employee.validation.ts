import { z } from "zod";

export const EmployeeStatusEnum = z.enum([
  "active",
  "disabled",
  "onhold",
  "on_hold",
  "fired",
  "resigned",
  "on_leave",
  "inactive",
  "terminated",
  "probation",
  "pending_password",
]);

export const CreateEmployeeSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  name: z.string().optional(),
  email: z.string().email("Valid work email is required"),
  phone: z.string().min(6, "Phone number is required"),
  gender: z.enum(["male", "female", "other"]).default("male"),
  dateOfBirth: z.union([z.string(), z.number()]),
  departmentId: z.string().optional(),
  department: z.string().optional(),
  designation: z.string().min(2, "Designation is required"),
  employmentType: z.enum(["full_time", "part_time", "contract", "intern"]).default("full_time"),
  status: EmployeeStatusEnum.default("active"),
  role: z.string().optional(),
  dateOfJoining: z.union([z.string(), z.number()]),
  managerName: z.string().optional(),
  workLocation: z.string().default("Bangalore HQ"),
  salary: z.number().optional(),
  ctc: z.number().optional(),
  basicSalary: z.number().optional(),
  hra: z.number().optional(),
  allowances: z.number().optional(),
  pfDeduction: z.number().optional(),
  taxDeduction: z.number().optional(),
  companyId: z.string().optional(),
  companyName: z.string().optional(),
  address: z.any().optional(),
  emergencyContact: z.any().optional(),
});

export const UpdateEmployeeSchema = CreateEmployeeSchema.partial();

export const UpdateStatusSchema = z.object({
  status: EmployeeStatusEnum,
});

export const BulkDeleteSchema = z.object({
  ids: z.array(z.string()).min(1, "At least one employee ID is required"),
});
