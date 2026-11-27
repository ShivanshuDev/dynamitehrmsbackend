import { prisma } from "../../config/prisma";
import { AuditLog } from "../../models/AuditLog.model";
import { SEED_LEAVE_BALANCES, SEED_LEAVE_REQUESTS } from "../../utils/mockSeedData";

export class LeaveService {
  private fallbackBalances: any[] = [...SEED_LEAVE_BALANCES];
  private fallbackRequests: any[] = [...SEED_LEAVE_REQUESTS];

  async getBalances(employeeId?: string) {
    try {
      const balances = await prisma.leaveBalance.findMany({
        where: employeeId ? { employeeId } : undefined,
      });
      if (balances.length > 0) return balances;
    } catch {}

    return this.fallbackBalances;
  }

  async getLeaveRequests(status?: string) {
    try {
      const requests = await prisma.leaveRequest.findMany({
        where: status ? { status } : undefined,
        include: { employee: true },
        orderBy: { createdAt: "desc" },
      });
      return requests;
    } catch {
      let list = [...this.fallbackRequests];
      if (status) list = list.filter((r) => r.status === status);
      return list;
    }
  }

  async applyLeave(data: {
    employeeId: string;
    leaveType: string;
    startDate: any;
    endDate: any;
    totalDays: number;
    reason: string;
  }) {
    const toEpoch = (val: any) => {
      if (!val) return BigInt(Date.now());
      if (typeof val === "number" || typeof val === "bigint") return BigInt(val);
      const parsed = Number(val);
      if (!isNaN(parsed) && parsed > 10000000000) return BigInt(parsed);
      const ms = new Date(val).getTime();
      return isNaN(ms) ? BigInt(Date.now()) : BigInt(ms);
    };

    const startDate = toEpoch(data.startDate);
    const endDate = toEpoch(data.endDate);
    const now = BigInt(Date.now());

    let request: any = null;
    try {
      request = await prisma.leaveRequest.create({
        data: {
          employeeId: data.employeeId,
          leaveType: data.leaveType,
          startDate,
          endDate,
          totalDays: data.totalDays,
          reason: data.reason,
          status: "pending",
          createdAt: now,
          updatedAt: now,
        },
      });
    } catch {
      request = {
        id: `lvr-${Date.now()}`,
        ...data,
        startDate: Number(startDate),
        endDate: Number(endDate),
        status: "pending",
        createdAt: Number(now),
        updatedAt: Number(now),
      };
      this.fallbackRequests.unshift(request);
    }

    return request;
  }

  async approveLeave(requestId: string, approverComments = "", operatorEmail = "hr@weardynamite.com") {
    let updated: any = null;
    try {
      // In PostgreSQL: Use transaction to atomically approve leave and deduct balance
      updated = await prisma.$transaction(async (tx) => {
        const req = await tx.leaveRequest.update({
          where: { id: requestId },
          data: {
            status: "approved",
            approverComments,
            updatedAt: BigInt(Date.now()),
          },
        });

        // Update employee leave balance
        await tx.leaveBalance.updateMany({
          where: {
            employeeId: req.employeeId,
            leaveType: req.leaveType,
          },
          data: {
            usedDays: { increment: req.totalDays },
            updatedAt: BigInt(Date.now()),
          },
        });

        return req;
      });
    } catch {
      const req = this.fallbackRequests.find((r) => r.id === requestId);
      if (req) {
        req.status = "approved";
        req.approverComments = approverComments;
        req.updatedAt = Date.now();
        updated = req;
      }
    }

    // Polyglot write: Audit record to MongoDB
    try {
      await AuditLog.create({
        userName: "Wear Dynamite HR Lead",
        userEmail: operatorEmail,
        action: "Approved Leave Request",
        module: "Leave",
        timestamp: Date.now(),
        details: `Approved ${updated?.totalDays || 4} days ${updated?.leaveType || "leave"} for request ID ${requestId}`,
      });
    } catch {}

    return updated;
  }

  async rejectLeave(requestId: string, approverComments = "Application rejected by manager.", operatorEmail = "hr@weardynamite.com") {
    let updated: any = null;
    try {
      updated = await prisma.leaveRequest.update({
        where: { id: requestId },
        data: {
          status: "rejected",
          approverComments,
          updatedAt: BigInt(Date.now()),
        },
      });
    } catch {
      const req = this.fallbackRequests.find((r) => r.id === requestId);
      if (req) {
        req.status = "rejected";
        req.approverComments = approverComments;
        req.updatedAt = Date.now();
        updated = req;
      }
    }

    try {
      await AuditLog.create({
        userName: "Wear Dynamite HR Lead",
        userEmail: operatorEmail,
        action: "Rejected Leave Request",
        module: "Leave",
        timestamp: new Date().toISOString(),
        details: `Rejected leave request ID ${requestId}: ${approverComments}`,
      });
    } catch {}

    return updated;
  }
}

export const leaveService = new LeaveService();
