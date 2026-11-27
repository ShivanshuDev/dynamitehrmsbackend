import { AuditLog } from "../../models/AuditLog.model";
import { Announcement } from "../../models/Announcement.model";
import { DocumentVault } from "../../models/DocumentVault.model";
import { SEED_AUDIT_LOGS, SEED_ANNOUNCEMENTS } from "../../utils/mockSeedData";

export class SettingsService {
  private companySettings = {
    companyName: "Wear Dynamite Global Technologies Inc.",
    legalEntity: "Wear Dynamite Tech Solutions Pvt. Ltd.",
    taxId: "GSTIN29AAACP1234M1Z5",
    contactEmail: "hr@weardynamite.com",
    phone: "+91 80 4455 6677",
    website: "https://weardynamite.com",
    currency: "INR",
    timezone: "Asia/Kolkata (IST +5:30)",
    fiscalYearStart: "April 1",
    address: "Building 4, Outer Ring Road Tech Park, Indiranagar, Bangalore 560038",
  };

  private securitySettings = {
    twoFactorEnforced: true,
    sessionTimeoutMinutes: 60,
    passwordExpirationDays: 90,
    allowMobileBiometric: true,
    ipWhitelistEnabled: false,
    strictDeviceBinding: true,
  };

  async getCompanySettings() {
    return this.companySettings;
  }

  async updateCompanySettings(data: any) {
    this.companySettings = { ...this.companySettings, ...data };
    return this.companySettings;
  }

  async getSecuritySettings() {
    return this.securitySettings;
  }

  async updateSecuritySettings(data: any) {
    this.securitySettings = { ...this.securitySettings, ...data };
    return this.securitySettings;
  }

  async getAuditLogs(limit = 20) {
    try {
      const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(limit).lean();
      if (logs && logs.length > 0) return logs;
    } catch {}

    return SEED_AUDIT_LOGS;
  }

  async getAnnouncements() {
    try {
      const list = await Announcement.find({ isActive: true }).sort({ createdAt: -1 }).lean();
      if (list && list.length > 0) return list;
    } catch {}

    return SEED_ANNOUNCEMENTS;
  }

  async getEmployeeDocuments(employeeId: string) {
    try {
      const docs = await DocumentVault.find({ employeeId }).sort({ createdAt: -1 }).lean();
      if (docs && docs.length > 0) return docs;
    } catch {}

    return [
      {
        id: "doc-1",
        title: "Employment_Agreement_2026.pdf",
        type: "contract",
        fileSize: "1.4 MB",
        uploadDate: "2026-04-01",
        fileUrl: "#",
      },
      {
        id: "doc-2",
        title: "Government_ID_Proof.pdf",
        type: "id_proof",
        fileSize: "840 KB",
        uploadDate: "2026-04-02",
        fileUrl: "#",
      },
    ];
  }

  async getRolesConfig() {
    return [
      {
        role: "admin",
        name: "Super Administrator",
        description: "Unrestricted access across all company entities, system configurations, and security policies.",
        userCount: 3,
        permissions: [
          { module: "employee", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "department", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "attendance", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "leave", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "payroll", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "reports", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "settings", canView: true, canCreate: true, canEdit: true, canDelete: true },
        ],
      },
      {
        role: "hr_manager",
        name: "HR Business Partner / Manager",
        description: "Full management of employees, leave approvals, attendance tracking, and reports.",
        userCount: 8,
        permissions: [
          { module: "employee", canView: true, canCreate: true, canEdit: true, canDelete: false },
          { module: "department", canView: true, canCreate: true, canEdit: true, canDelete: false },
          { module: "attendance", canView: true, canCreate: true, canEdit: true, canDelete: false },
          { module: "leave", canView: true, canCreate: true, canEdit: true, canDelete: true },
          { module: "payroll", canView: true, canCreate: true, canEdit: false, canDelete: false },
          { module: "reports", canView: true, canCreate: true, canEdit: false, canDelete: false },
          { module: "settings", canView: true, canCreate: false, canEdit: false, canDelete: false },
        ],
      },
      {
        role: "employee",
        name: "Employee Self-Service",
        description: "Personal self-service: apply leaves, check-in attendance, view salary slips and profile.",
        userCount: 133,
        permissions: [
          { module: "employee", canView: true, canCreate: false, canEdit: false, canDelete: false },
          { module: "department", canView: true, canCreate: false, canEdit: false, canDelete: false },
          { module: "attendance", canView: true, canCreate: true, canEdit: false, canDelete: false },
          { module: "leave", canView: true, canCreate: true, canEdit: false, canDelete: false },
          { module: "payroll", canView: true, canCreate: false, canEdit: false, canDelete: false },
          { module: "reports", canView: false, canCreate: false, canEdit: false, canDelete: false },
          { module: "settings", canView: false, canCreate: false, canEdit: false, canDelete: false },
        ],
      },
    ];
  }
}

export const settingsService = new SettingsService();
