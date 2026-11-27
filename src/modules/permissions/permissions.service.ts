import { redis } from "../../config/redis";
import { AuditLog } from "../../models/AuditLog.model";

export interface ModulePermission {
  module:
    | "dashboard"
    | "employee"
    | "offer_letter"
    | "id_card"
    | "department"
    | "attendance"
    | "leave"
    | "payroll"
    | "reports"
    | "settings"
    | "assets"
    | "expenses"
    | "recruitment"
    | "performance"
    | "offboarding"
    | "helpdesk";
  canView: boolean;   // Read
  canCreate: boolean; // Write
  canEdit: boolean;   // Edit
  canDelete: boolean; // Delete
}

export interface RolePermissionConfig {
  role: string;
  name: string;
  description: string;
  permissions: ModulePermission[];
}

export interface EmployeePermissionOverride {
  employeeId: string;
  employeeEmail: string;
  employeeName: string;
  permissions: ModulePermission[];
}

const DEFAULT_MODULES = [
  "dashboard",
  "employee",
  "offer_letter",
  "id_card",
  "department",
  "attendance",
  "leave",
  "payroll",
  "reports",
  "settings",
  "assets",
  "expenses",
  "recruitment",
  "performance",
  "offboarding",
  "helpdesk",
] as const;

export const DEFAULT_ROLE_PERMISSIONS: RolePermissionConfig[] = [
  {
    role: "super_admin",
    name: "Super Administrator",
    description: "Absolute root governance, full CRUD across all entities and succession transfer rights.",
    permissions: DEFAULT_MODULES.map((m) => ({
      module: m,
      canView: true,
      canCreate: true,
      canEdit: true,
      canDelete: true,
    })),
  },
  {
    role: "admin",
    name: "System Administrator",
    description: "Enterprise management, employee lifecycle governance, and administrative oversight.",
    permissions: DEFAULT_MODULES.map((m) => ({
      module: m,
      canView: true,
      canCreate: true,
      canEdit: true,
      canDelete: m !== "settings",
    })),
  },
  {
    role: "hr_manager",
    name: "HR Business Partner / Manager",
    description: "People operations, employee onboarding, attendance, leave approvals, and payroll processing.",
    permissions: DEFAULT_MODULES.map((m) => ({
      module: m,
      canView: m !== "settings",
      canCreate: ["employee", "offer_letter", "id_card", "attendance", "leave", "payroll", "assets", "expenses", "recruitment", "performance", "offboarding", "helpdesk"].includes(m),
      canEdit: ["employee", "offer_letter", "id_card", "attendance", "leave", "assets", "expenses", "recruitment", "performance", "offboarding", "helpdesk"].includes(m),
      canDelete: ["leave", "expenses", "recruitment"].includes(m),
    })),
  },
  {
    role: "department_head",
    name: "Department Head / Manager",
    description: "Team management, operational department analytics, shift tracking, and leave authorizations.",
    permissions: DEFAULT_MODULES.map((m) => ({
      module: m,
      canView: ["dashboard", "employee", "offer_letter", "id_card", "department", "attendance", "leave", "reports", "assets", "expenses", "performance", "helpdesk"].includes(m),
      canCreate: ["attendance", "leave", "expenses", "performance", "helpdesk"].includes(m),
      canEdit: ["attendance", "leave", "expenses", "performance"].includes(m),
      canDelete: false,
    })),
  },
  {
    role: "employee",
    name: "Standard Employee (Self-Service)",
    description: "Personal workplace self-service: attendance clock-in, personal leave requests, and individual profile.",
    permissions: DEFAULT_MODULES.map((m) => ({
      module: m,
      canView: ["dashboard", "id_card", "attendance", "leave", "expenses", "performance", "helpdesk"].includes(m),
      canCreate: ["attendance", "leave", "expenses", "helpdesk"].includes(m),
      canEdit: ["expenses"].includes(m),
      canDelete: false,
    })),
  },
];

export class PermissionsService {
  private companyMatrices: Map<string, RolePermissionConfig[]> = new Map();
  private employeeOverrides: Map<string, EmployeePermissionOverride[]> = new Map();

  async getPermissions(companyId = "comp-001") {
    // 1. Check Redis cache
    const cached = await redis.get(`permissions:matrix:${companyId}`);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {}
    }

    const rawRoles = this.companyMatrices.get(companyId) || DEFAULT_ROLE_PERMISSIONS;
    const roles = rawRoles.map((r) => {
      const def = DEFAULT_ROLE_PERMISSIONS.find((d) => d.role === r.role);
      if (!def) return r;
      const existing = new Set(r.permissions.map((p) => p.module));
      const missing = def.permissions.filter((dp) => !existing.has(dp.module));
      return { ...r, permissions: [...r.permissions, ...missing] };
    });
    const overrides = this.employeeOverrides.get(companyId) || [];

    const data = {
      roles,
      overrides,
      availableModules: DEFAULT_MODULES,
    };

    await redis.set(`permissions:matrix:${companyId}`, JSON.stringify(data), "EX", 300);
    return data;
  }

  async updatePermissions({
    companyId = "comp-001",
    roles,
    overrides,
    operatorEmail = "superadmin@weardynamite.com",
    operatorRole = "admin",
  }: {
    companyId?: string;
    roles?: RolePermissionConfig[];
    overrides?: EmployeePermissionOverride[];
    operatorEmail?: string;
    operatorRole?: string;
  }) {
    if (roles) {
      this.companyMatrices.set(companyId, roles);
    }
    if (overrides) {
      this.employeeOverrides.set(companyId, overrides);
    }

    const updated = {
      roles: this.companyMatrices.get(companyId) || DEFAULT_ROLE_PERMISSIONS,
      overrides: this.employeeOverrides.get(companyId) || [],
      availableModules: DEFAULT_MODULES,
    };

    // Invalidate Redis cache
    await redis.set(`permissions:matrix:${companyId}`, JSON.stringify(updated), "EX", 86400);

    // Audit log
    try {
      await AuditLog.create({
        userName: `${operatorRole.toUpperCase()} (${operatorEmail})`,
        userEmail: operatorEmail,
        action: "Updated Master Permissions Matrix",
        module: "Permissions & Access Governance",
        timestamp: Date.now(),
        details: `Saved granular Read/Write/Edit/Delete permissions for company ${companyId}`,
      });
    } catch {}

    return updated;
  }
}

export const permissionsService = new PermissionsService();
