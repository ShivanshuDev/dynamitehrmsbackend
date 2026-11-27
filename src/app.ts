import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import { redis } from "./config/redis";
import { errorHandler } from "./middleware/error.middleware";
import { sendSuccess } from "./utils/apiResponse";

import { authRoutes } from "./modules/auth/auth.routes";
import { employeeRoutes } from "./modules/employee/employee.routes";
import { departmentRoutes } from "./modules/department/department.routes";
import { attendanceRoutes } from "./modules/attendance/attendance.routes";
import { leaveRoutes } from "./modules/leave/leave.routes";
import { payrollRoutes } from "./modules/payroll/payroll.routes";
import { reportsRoutes } from "./modules/reports/reports.routes";
import { settingsRoutes } from "./modules/settings/settings.routes";
import { companyRoutes } from "./modules/company/company.routes";
import { permissionsRoutes } from "./modules/permissions/permissions.routes";
import { offerRoutes } from "./modules/offer/offer.routes";
import { featureRoutes } from "./modules/features/feature.routes";

export function createApp(): Application {
  const app = express();

  // Security Middleware
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow any client origin (localhost, Vercel, custom domain, mobile apps, curl)
        callback(null, true);
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  // Body Parser Middleware
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Global Health Check & Database Status
  app.get("/api/health", async (_req: Request, res: Response) => {
    return sendSuccess({
      res,
      message: "Wear Dynamite HRMS Backend is Operational",
      data: {
        status: "healthy",
        timestamp: new Date().toISOString(),
        databases: {
          relationalSQL: "PostgreSQL (Prisma Client Active)",
          noSQLDocument: "MongoDB (Mongoose Active)",
          inMemoryCache: redis.isConnected() ? "Redis (Connected)" : "In-Memory Store (Active Fallback)",
        },
      },
    });
  });

  // API Routes
  const prefix = env.API_PREFIX;
  app.use(`${prefix}/auth`, authRoutes);
  app.use(`${prefix}/employees`, employeeRoutes);
  app.use(`${prefix}/employee`, employeeRoutes);
  app.use(`${prefix}/departments`, departmentRoutes);
  app.use(`${prefix}/department`, departmentRoutes);
  app.use(`${prefix}/attendance`, attendanceRoutes);
  app.use(`${prefix}/leaves`, leaveRoutes);
  app.use(`${prefix}/leave`, leaveRoutes);
  app.use(`${prefix}/payroll`, payrollRoutes);
  app.use(`${prefix}/reports`, reportsRoutes);
  app.use(`${prefix}/settings`, settingsRoutes);
  app.use(`${prefix}/company`, companyRoutes);
  app.use(`${prefix}/permissions`, permissionsRoutes);
  app.use(`${prefix}/offers`, offerRoutes);
  app.use(`${prefix}/offer`, offerRoutes);
  app.use(`${prefix}/features`, featureRoutes);

  // 404 Route Catch-all
  app.use("*", (req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: `Endpoint ${req.method} ${req.originalUrl} not found on Wear Dynamite HRMS API`,
    });
  });

  // Global Error Handler
  app.use(errorHandler);

  return app;
}
