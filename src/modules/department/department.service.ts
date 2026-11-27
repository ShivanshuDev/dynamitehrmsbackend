import { prisma } from "../../config/prisma";
import { AuditLog } from "../../models/AuditLog.model";
import { SEED_DEPARTMENTS } from "../../utils/mockSeedData";

export class DepartmentService {
  private fallbackStore: any[] = [...SEED_DEPARTMENTS];

  addDepartments(departments: any[]) {
    this.fallbackStore.unshift(...departments);
  }

  async getDepartments(companyId = "") {
    const effectiveCompanyId = companyId || "comp-001";
    const isWearDynamite =
      effectiveCompanyId === "comp-001" ||
      effectiveCompanyId === "REG-2026-WD8891" ||
      effectiveCompanyId.toLowerCase().includes("wear");

    try {
      const where: any = isWearDynamite
        ? {
            OR: [
              { companyId: "comp-001" },
              { companyId: "REG-2026-WD8891" },
              { companyId: null },
            ],
          }
        : { companyId: effectiveCompanyId };

      const depts = await prisma.department.findMany({
        where,
        include: {
          _count: {
            select: { employees: true },
          },
        },
        orderBy: { name: "asc" },
      });

      return depts.map((d: any) => ({
        ...d,
        employeeCount: d._count?.employees || 0,
      }));
    } catch {
      let list = [...this.fallbackStore];
      if (isWearDynamite) {
        list = list.filter((d) => (d.companyId || "comp-001") === "comp-001" || d.companyId === "REG-2026-WD8891");
      } else {
        list = list.filter((d) => d.companyId === effectiveCompanyId);
      }
      return list.map((d) => ({
        ...d,
        employeeCount: d.employeeCount ?? (d.code === "ENG" ? 64 : d.code === "PROD" ? 22 : 14),
      }));
    }
  }

  async getDepartmentById(id: string) {
    try {
      const dept = await prisma.department.findUnique({
        where: { id },
        include: { employees: true },
      });
      if (dept) return dept;
    } catch {}

    return this.fallbackStore.find((d) => d.id === id);
  }

  async createDepartment(data: any, operatorEmail = "admin@weardynamite.com") {
    const id = `dept-${data.code.toLowerCase()}`;
    let created: any = null;

    try {
      created = await prisma.department.create({
        data: {
          id,
          ...data,
        },
      });
    } catch {
      created = { id, employeeCount: 0, ...data };
      this.fallbackStore.push(created);
    }

    try {
      await AuditLog.create({
        userName: "Wear Dynamite Admin",
        userEmail: operatorEmail,
        action: "Created Department Unit",
        module: "Department",
        timestamp: new Date().toISOString(),
        details: `Established ${data.name} (${data.code}) with annual budget of ₹${data.annualBudget}`,
      });
    } catch {}

    return created;
  }

  async updateDepartment(id: string, data: any, operatorEmail = "admin@weardynamite.com") {
    let updated: any = null;

    try {
      updated = await prisma.department.update({
        where: { id },
        data,
      });
    } catch {
      const idx = this.fallbackStore.findIndex((d) => d.id === id);
      if (idx !== -1) {
        this.fallbackStore[idx] = { ...this.fallbackStore[idx], ...data };
        updated = this.fallbackStore[idx];
      }
    }

    try {
      await AuditLog.create({
        userName: "Wear Dynamite Admin",
        userEmail: operatorEmail,
        action: "Updated Department Budget / Head",
        module: "Department",
        timestamp: new Date().toISOString(),
        details: `Updated parameters for department ${id}`,
      });
    } catch {}

    return updated;
  }

  async deleteDepartment(id: string, operatorEmail = "admin@weardynamite.com") {
    // Safeguard check: cannot delete department with assigned team members
    try {
      const count = await prisma.employee.count({
        where: { departmentId: id },
      });
      if (count > 0) {
        throw new Error(`Cannot delete department: ${count} active team members are currently assigned.`);
      }

      await prisma.department.delete({ where: { id } });
    } catch (err: any) {
      if (err.message?.includes("Cannot delete department")) {
        throw err;
      }
      this.fallbackStore = this.fallbackStore.filter((d) => d.id !== id);
    }

    try {
      await AuditLog.create({
        userName: "Wear Dynamite Admin",
        userEmail: operatorEmail,
        action: "Disbanded Department Unit",
        module: "Department",
        timestamp: new Date().toISOString(),
        details: `Deleted department ID ${id}`,
      });
    } catch {}

    return { success: true };
  }
}

export const departmentService = new DepartmentService();
