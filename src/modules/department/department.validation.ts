import { z } from "zod";

export const CreateDepartmentSchema = z.object({
  code: z.string().min(2, "Code must be at least 2 characters").toUpperCase(),
  name: z.string().min(3, "Name must be at least 3 characters"),
  headName: z.string().min(2, "Department head name is required"),
  headEmail: z.string().email("Valid head email is required"),
  annualBudget: z.number().min(0, "Budget must be a positive number"),
  color: z.string().default("indigo"),
});

export const UpdateDepartmentSchema = CreateDepartmentSchema.partial();
