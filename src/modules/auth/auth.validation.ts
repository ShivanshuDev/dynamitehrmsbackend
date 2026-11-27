import { z } from "zod";

export const LoginSchema = z.object({
  email: z.string().email("Please provide a valid work email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().email("Please provide a valid work email"),
});

export const VerifyOtpSchema = z.object({
  email: z.string().email("Please provide a valid work email"),
  otp: z.string().length(6, "OTP must be exactly 6 digits"),
});

export const ResetPasswordSchema = z.object({
  email: z.string().email("Please provide a valid work email"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
  confirmPassword: z.string().min(8, "Confirm password must be at least 8 characters"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});
