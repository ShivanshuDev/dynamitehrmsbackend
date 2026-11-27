import { Request, Response } from "express";
import { authService } from "./auth.service";
import { sendSuccess, sendError } from "../../utils/apiResponse";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";

export class AuthController {
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      return sendSuccess({
        res,
        message: "Login successful",
        data: result,
      });
    } catch (error) {
      return sendError({
        res,
        statusCode: 400,
        message: (error as Error).message || "Authentication failed",
      });
    }
  }

  async logout(req: AuthenticatedRequest, res: Response) {
    try {
      const token = req.headers.authorization?.split(" ")[1];
      if (token) {
        await authService.logout(token);
      }
      return sendSuccess({
        res,
        message: "Logged out successfully",
      });
    } catch (error) {
      return sendError({
        res,
        message: "Logout failed",
      });
    }
  }

  async forgotPassword(req: Request, res: Response) {
    try {
      const { email } = req.body;
      await authService.generateOtp(email);
      return sendSuccess({
        res,
        message: "Verification code has been dispatched to your email address.",
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to dispatch verification code",
      });
    }
  }

  async verifyOtp(req: Request, res: Response) {
    try {
      const { email, otp } = req.body;
      const isValid = await authService.verifyOtp(email, otp);
      if (!isValid) {
        return sendError({
          res,
          statusCode: 400,
          message: "Invalid or expired OTP code. Use 123456 for demo verification.",
        });
      }
      return sendSuccess({
        res,
        message: "OTP verified successfully. You may now reset your password.",
      });
    } catch (error) {
      return sendError({
        res,
        message: "OTP verification failed",
      });
    }
  }

  async resetPassword(req: Request, res: Response) {
    try {
      const { email, newPassword } = req.body;
      await authService.resetPassword(email, newPassword);
      return sendSuccess({
        res,
        message: "Password reset successfully. Please sign in with your new password.",
      });
    } catch (error) {
      return sendError({
        res,
        message: "Password reset failed",
      });
    }
  }

  async getMe(req: AuthenticatedRequest, res: Response) {
    try {
      const user = await authService.getMe(req.user!.id);
      return sendSuccess({
        res,
        data: user,
      });
    } catch (error) {
      return sendError({
        res,
        statusCode: 401,
        message: (error as Error).message || "Session expired or account deactivated",
        errors: { code: "ACCOUNT_INACTIVE" },
      });
    }
  }
}

export const authController = new AuthController();
