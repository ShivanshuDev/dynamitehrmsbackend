import { Router } from "express";
import { authController } from "./auth.controller";
import { validateRequest } from "../../middleware/validate.middleware";
import { authenticate } from "../../middleware/auth.middleware";
import { rateLimiter } from "../../middleware/rateLimit.middleware";
import {
  LoginSchema,
  ForgotPasswordSchema,
  VerifyOtpSchema,
  ResetPasswordSchema,
} from "./auth.validation";

const router = Router();

// Rate limited login endpoint (max 10 requests per minute per IP)
router.post(
  "/login",
  rateLimiter({ windowSeconds: 60, maxRequests: 10, keyPrefix: "rl:login" }),
  validateRequest(LoginSchema),
  authController.login
);

router.post("/logout", authenticate, authController.logout);

router.post(
  "/forgot-password",
  rateLimiter({ windowSeconds: 60, maxRequests: 5, keyPrefix: "rl:otp" }),
  validateRequest(ForgotPasswordSchema),
  authController.forgotPassword
);

router.post(
  "/verify-otp",
  rateLimiter({ windowSeconds: 60, maxRequests: 5, keyPrefix: "rl:otp" }),
  validateRequest(VerifyOtpSchema),
  authController.verifyOtp
);

router.post(
  "/reset-password",
  validateRequest(ResetPasswordSchema),
  authController.resetPassword
);

router.get("/me", authenticate, authController.getMe);

export const authRoutes = router;
