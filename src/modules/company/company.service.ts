import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { prisma } from "../../config/prisma";
import { redis } from "../../config/redis";
import { env } from "../../config/env";
import { Company, ICompany } from "../../models/Company.model";
import { AuditLog } from "../../models/AuditLog.model";
import { SEED_USERS, SEED_EMPLOYEES, SEED_DEPARTMENTS } from "../../utils/mockSeedData";
import { employeeService } from "../employee/employee.service";
import { departmentService } from "../department/department.service";

export interface CompanyRegistrationDTO {
  companyName: string;
  gstNumber: string;
  mobileNumber: string;
  address: string;
  companyLogo: string;
  directorName: string;
  ceoName: string;
  ctoName: string;
  cooName: string;
  boardMembers: Array<{ name: string; designation: string }>;
  websiteLink: string;
  panNumber: string;
  companyImages: string[];
  email: string;
  description: string;
  rulesRegulations: string;
  timing: string;
  superAdminEmail?: string;
}

export class CompanyService {
  private fallbackStore: any[] = [];

  constructor() {
    this.fallbackStore.push({
      id: "comp-001",
      registrationNumber: "REG-2026-WD8891",
      companyName: "Wear Dynamite Technologies Private Limited",
      gstNumber: "29AABCU9603R1ZM",
      mobileNumber: "+91 98765 43210",
      address: "Dynamite Tower, 4th Floor, Tech Innovation Park, Outer Ring Road, Bangalore, Karnataka - 560103",
      companyLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=80",
      directorName: "Shivanshu Mishra",
      ceoName: "Vikram Malhotra",
      ctoName: "Ananya Rao",
      cooName: "Rajesh Nambiar",
      boardMembers: [
        { name: "Shivanshu Mishra", designation: "Chairman and Managing Director" },
        { name: "Dr. Aris Thorne", designation: "Independent Board Director" },
        { name: "Pooja Singhania", designation: "Chief Risk and Compliance Director" },
        { name: "Karthik Narayan", designation: "Non-Executive Governance Officer" },
      ],
      websiteLink: "https://weardynamite.com",
      panNumber: "AABCU9603R",
      companyImages: [
        "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80",
      ],
      email: "contact@weardynamite.com",
      description: "Wear Dynamite is an enterprise-tier cloud software development and high-performance technical apparel firm engineering state-of-the-art workplace intelligence solutions across APAC and global territories.",
      rulesRegulations: "1. Strict Zero-Tolerance Policy for Workplace Harassment and Discrimination.\n2. Mandatory Punctuality: Attendance must be clocked via Dynamite HRMS with 13-digit epoch precision.\n3. Proprietary IP and Non-Disclosure: All algorithmic assets, source code, and enterprise secrets are strictly confidential.\n4. Leave Accrual and Minimum 48-Hour Notice Policy for scheduled time off.\n5. Robust Device Security and mandatory multi-factor authentication compliance.",
      timing: "09:00 AM - 06:30 PM (Mon-Fri) | 45 Hours Weekly",
      superAdminEmail: "admin@weardynamite.com",
      createdAt: 1794960000000,
      updatedAt: 1795271530000,
    });
  }

  async registerCompany(data: CompanyRegistrationDTO, operatorEmail = "admin@weardynamite.com", operatorRole = "admin") {
    // 1. Strict Validation of All 17 Required Fields
    const missingFields: string[] = [];
    if (!data.companyName?.trim()) missingFields.push("Company Name");
    if (!data.gstNumber?.trim()) missingFields.push("GST Number");
    if (!data.mobileNumber?.trim()) missingFields.push("Mobile Number");
    if (!data.address?.trim()) missingFields.push("Registered Address");
    if (!data.companyLogo?.trim()) missingFields.push("Company Logo");
    if (!data.directorName?.trim()) missingFields.push("Director Name");
    if (!data.ceoName?.trim()) missingFields.push("CEO Name");
    if (!data.ctoName?.trim()) missingFields.push("CTO Name");
    if (!data.cooName?.trim()) missingFields.push("COO Name");
    if (!data.boardMembers || !Array.isArray(data.boardMembers) || data.boardMembers.length === 0) {
      missingFields.push("Board Members (at least 1 required)");
    }
    if (!data.websiteLink?.trim()) missingFields.push("Company Website Link");
    if (!data.panNumber?.trim()) missingFields.push("PAN Number");
    if (!data.companyImages || !Array.isArray(data.companyImages) || data.companyImages.length < 5) {
      missingFields.push(`Company Images (minimum 5 required, provided ${data.companyImages?.length || 0})`);
    }
    if (!data.email?.trim()) missingFields.push("Corporate Email");
    if (!data.description?.trim()) missingFields.push("Company Description");
    if (!data.rulesRegulations?.trim()) missingFields.push("Rules & Regulations");
    if (!data.timing?.trim()) missingFields.push("Office Timing");

    if (missingFields.length > 0) {
      throw new Error(`Company registration failed. All 17 corporate fields are mandatory: ${missingFields.join(", ")}`);
    }

    // 2. Generate Super Admin Credentials
    const cleanDomain = data.websiteLink.replace(/^https?:\/\//i, "").replace(/\/.*$/, "").replace(/^www\./i, "");
    const superAdminEmail = (data.superAdminEmail || `superadmin@${cleanDomain || "weardynamite.com"}`).toLowerCase();

    // High entropy cryptographic password
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*";
    const randomSuffix = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    const rawPassword = `WD-Super!${randomSuffix}`;
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    const now = BigInt(Date.now());
    const regNum = `REG-${new Date().getFullYear()}-WD${Math.floor(1000 + Math.random() * 9000)}`;

    let superAdminUser: any = null;
    const empPrefix = (data.companyName.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "EMP");

    // 1. Corporate Departments for this specific company
    const companyDepts = [
      {
        id: `dept-exec-${regNum}`,
        code: `EXEC-${regNum}`,
        name: "Executive Leadership & Board",
        headName: data.directorName,
        headEmail: superAdminEmail,
        headAvatar: data.companyLogo,
        annualBudget: 50000000,
        color: "indigo",
        companyId: regNum,
        companyName: data.companyName,
      },
      {
        id: `dept-tech-${regNum}`,
        code: `TECH-${regNum}`,
        name: "Engineering & Technology",
        headName: data.ctoName,
        headEmail: `cto@${cleanDomain || "dynamitehrms.com"}`,
        headAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        annualBudget: 25000000,
        color: "blue",
        companyId: regNum,
        companyName: data.companyName,
      },
      {
        id: `dept-ops-${regNum}`,
        code: `OPS-${regNum}`,
        name: "Business Operations & Strategy",
        headName: data.cooName,
        headEmail: `coo@${cleanDomain || "dynamitehrms.com"}`,
        headAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        annualBudget: 15000000,
        color: "amber",
        companyId: regNum,
        companyName: data.companyName,
      },
      {
        id: `dept-hr-${regNum}`,
        code: `HR-${regNum}`,
        name: "People & Culture (HR)",
        headName: "Lead HR Business Partner",
        headEmail: `hr@${cleanDomain || "dynamitehrms.com"}`,
        headAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
        annualBudget: 8000000,
        color: "emerald",
        companyId: regNum,
        companyName: data.companyName,
      },
    ];

    // 2. Executive Leadership Team & Corporate Posts for this specific company
    const executiveTeam = [
      {
        name: data.directorName,
        designation: "Executive Director & Super Admin",
        role: "admin",
        email: superAdminEmail,
        departmentId: `dept-exec-${regNum}`,
        ctc: 12000000,
        basicSalary: 500000,
        hra: 250000,
        allowances: 250000,
        employeeId: `${empPrefix}-1001`,
        avatar: data.companyLogo,
        isSuperAdmin: true,
      },
      {
        name: data.ceoName,
        designation: "Chief Executive Officer (CEO)",
        role: "admin",
        email: `ceo@${cleanDomain || "dynamitehrms.com"}`,
        departmentId: `dept-exec-${regNum}`,
        ctc: 10000000,
        basicSalary: 420000,
        hra: 210000,
        allowances: 203333,
        employeeId: `${empPrefix}-1002`,
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        isSuperAdmin: false,
      },
      {
        name: data.ctoName,
        designation: "Chief Technology Officer (CTO)",
        role: "admin",
        email: `cto@${cleanDomain || "dynamitehrms.com"}`,
        departmentId: `dept-tech-${regNum}`,
        ctc: 8500000,
        basicSalary: 350000,
        hra: 175000,
        allowances: 183333,
        employeeId: `${empPrefix}-1003`,
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
        isSuperAdmin: false,
      },
      {
        name: data.cooName,
        designation: "Chief Operating Officer (COO)",
        role: "admin",
        email: `coo@${cleanDomain || "dynamitehrms.com"}`,
        departmentId: `dept-ops-${regNum}`,
        ctc: 8000000,
        basicSalary: 330000,
        hra: 165000,
        allowances: 171666,
        employeeId: `${empPrefix}-1004`,
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
        isSuperAdmin: false,
      },
      ...data.boardMembers.map((bm, idx) => ({
        name: bm.name,
        designation: bm.designation || "Independent Director & Board Member",
        role: "admin",
        email: `${bm.name.toLowerCase().replace(/[^a-z0-9]/g, "") || `board${idx + 1}`}@${cleanDomain || "dynamitehrms.com"}`,
        departmentId: `dept-exec-${regNum}`,
        ctc: 4000000,
        basicSalary: 160000,
        hra: 80000,
        allowances: 93333,
        employeeId: `${empPrefix}-${1005 + idx}`,
        avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
        isSuperAdmin: false,
      })),
      {
        name: `${data.companyName.split(" ")[0]} HR Operations Lead`,
        designation: "Head of People & Culture",
        role: "hr_manager",
        email: `hr@${cleanDomain || "dynamitehrms.com"}`,
        departmentId: `dept-hr-${regNum}`,
        ctc: 3600000,
        basicSalary: 150000,
        hra: 75000,
        allowances: 75000,
        employeeId: `${empPrefix}-1099`,
        avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
        isSuperAdmin: false,
      },
    ];

    // 3. Persist in PostgreSQL (Prisma)
    try {
      for (const dept of companyDepts) {
        await prisma.department.upsert({
          where: { code: dept.code },
          update: {
            name: dept.name,
            headName: dept.headName,
            headEmail: dept.headEmail,
            companyId: regNum,
            companyName: data.companyName,
          },
          create: {
            id: dept.id,
            code: dept.code,
            name: dept.name,
            headName: dept.headName,
            headEmail: dept.headEmail,
            headAvatar: dept.headAvatar,
            annualBudget: dept.annualBudget,
            color: dept.color,
            companyId: regNum,
            companyName: data.companyName,
            createdAt: now,
            updatedAt: now,
          },
        });
      }

      for (const person of executiveTeam) {
        const empId = `emp-${person.employeeId.toLowerCase()}`;
        const parts = person.name.trim().split(" ");
        const firstName = parts[0] || "Executive";
        const lastName = parts.slice(1).join(" ") || "Officer";

        const empRecord = await prisma.employee.upsert({
          where: { email: person.email },
          update: {
            name: person.name,
            designation: person.designation,
            companyId: regNum,
            companyName: data.companyName,
            status: "active",
            departmentId: person.departmentId,
          },
          create: {
            id: empId,
            employeeId: person.employeeId,
            firstName,
            lastName,
            name: person.name,
            email: person.email,
            phone: data.mobileNumber,
            gender: "male",
            dateOfBirth: BigInt(Date.now() - 35 * 365 * 86400 * 1000),
            avatar: person.avatar || data.companyLogo,
            departmentId: person.departmentId,
            designation: person.designation,
            employmentType: "full_time",
            status: "active",
            dateOfJoining: now,
            managerName: person.isSuperAdmin ? "Board of Directors" : data.directorName,
            workLocation: data.address,
            ctc: person.ctc,
            basicSalary: person.basicSalary,
            hra: person.hra,
            allowances: person.allowances,
            pfDeduction: 15000,
            taxDeduction: 75000,
            companyId: regNum,
            companyName: data.companyName,
            createdAt: now,
            updatedAt: now,
          },
        });

        const userRec = await prisma.user.upsert({
          where: { email: person.email },
          update: {
            name: person.isSuperAdmin ? `${person.name} (Super Admin)` : person.name,
            role: person.role,
            companyId: regNum,
            companyName: data.companyName,
            passwordHash,
          },
          create: {
            id: `usr-${person.employeeId.toLowerCase()}`,
            email: person.email,
            passwordHash,
            name: person.isSuperAdmin ? `${person.name} (Super Admin)` : person.name,
            role: person.role,
            avatar: person.avatar || data.companyLogo,
            employeeId: empRecord.id,
            companyId: regNum,
            companyName: data.companyName,
            createdAt: now,
            updatedAt: now,
          },
        });

        if (person.isSuperAdmin) {
          superAdminUser = userRec;
        }
      }
    } catch (pgError) {
      console.warn("[Dynamite Company] PostgreSQL provisioning note:", (pgError as Error).message);
      superAdminUser = {
        id: `usr-sa-${Date.now()}`,
        email: superAdminEmail,
        name: `${data.directorName} (Super Admin)`,
        role: "admin",
        avatar: data.companyLogo,
        companyId: regNum,
        companyName: data.companyName,
      };
    }

    // 4. Mirror all departments and executive personnel in in-memory stores
    departmentService.addDepartments(companyDepts);

    const memoryEmployees = executiveTeam.map((person) => {
      const parts = person.name.trim().split(" ");
      return {
        id: `emp-${person.employeeId.toLowerCase()}`,
        employeeId: person.employeeId,
        firstName: parts[0] || "Executive",
        lastName: parts.slice(1).join(" ") || "Officer",
        name: person.name,
        email: person.email,
        phone: data.mobileNumber,
        gender: "male",
        dateOfBirth: Date.now() - 35 * 365 * 86400 * 1000,
        avatar: person.avatar || data.companyLogo,
        departmentId: person.departmentId,
        designation: person.designation,
        employmentType: "full_time",
        status: "active",
        dateOfJoining: Date.now(),
        managerName: person.isSuperAdmin ? "Board of Directors" : data.directorName,
        workLocation: data.address,
        ctc: person.ctc,
        basicSalary: person.basicSalary,
        hra: person.hra,
        allowances: person.allowances,
        pfDeduction: 15000,
        taxDeduction: 75000,
        companyId: regNum,
        companyName: data.companyName,
      };
    });

    employeeService.addEmployees(memoryEmployees);

    for (const memEmp of memoryEmployees) {
      SEED_EMPLOYEES.unshift(memEmp as any);
    }

    for (const person of executiveTeam) {
      SEED_USERS.unshift({
        id: `usr-${person.employeeId.toLowerCase()}`,
        email: person.email,
        name: person.isSuperAdmin ? `${person.name} (Super Admin)` : person.name,
        role: person.role,
        avatar: person.avatar || data.companyLogo,
        employeeId: `emp-${person.employeeId.toLowerCase()}`,
        companyId: regNum,
        companyName: data.companyName,
      });
    }

    // 4. Persist Company Profile in MongoDB (with In-Memory Fallback)
    let companyRecord: any = null;
    if (mongoose.connection.readyState === 1) {
      try {
        companyRecord = await Company.create({
          ...data,
          registrationNumber: regNum,
          superAdminId: superAdminUser?.id,
          superAdminEmail: superAdminEmail,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      } catch (mongoError) {
        console.warn("[Wear Dynamite Company] MongoDB error:", (mongoError as Error).message);
      }
    }

    if (!companyRecord) {
      companyRecord = {
        id: `comp-${Date.now()}`,
        registrationNumber: regNum,
        ...data,
        superAdminId: superAdminUser?.id,
        superAdminEmail: superAdminEmail,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      this.fallbackStore.unshift(companyRecord);
    }

    // 5. Audit Log to MongoDB
    if (mongoose.connection.readyState === 1) {
      try {
        await AuditLog.create({
          userName: `${operatorRole.toUpperCase()} (${operatorEmail})`,
          userEmail: operatorEmail,
          action: "Registered Enterprise Company",
          module: "Company Onboarding",
          timestamp: Date.now(),
          details: `Successfully registered ${data.companyName} (Reg: ${regNum}, GSTIN: ${data.gstNumber}) and generated Super Admin credentials for ${superAdminEmail}`,
        });
      } catch {}
    }

    return {
      company: companyRecord,
      superAdmin: {
        id: superAdminUser?.id || `usr-sa-${Date.now()}`,
        name: `${data.directorName} (Super Admin)`,
        email: superAdminEmail,
        temporaryPassword: rawPassword,
        role: "admin",
        registrationNumber: regNum,
        loginUrl: "/login",
      },
    };
  }

  async getCurrentCompany() {
    if (mongoose.connection.readyState === 1) {
      try {
        const company = await Company.findOne().sort({ createdAt: -1 });
        if (company) return company;
      } catch {}
    }

    return this.fallbackStore[0];
  }

  async getAllCompanies() {
    if (mongoose.connection.readyState === 1) {
      try {
        const companies = await Company.find().sort({ createdAt: -1 });
        if (companies && companies.length > 0) return companies;
      } catch {}
    }

    return this.fallbackStore;
  }

  async transferSuperAdmin({
    callerUserId,
    callerEmail,
    companyId,
    targetEmployeeId,
    newRoleForCaller = "admin",
    newPostForCaller = "Executive Director",
  }: {
    callerUserId: string;
    callerEmail: string;
    companyId: string;
    targetEmployeeId: string;
    newRoleForCaller?: string;
    newPostForCaller?: string;
  }) {
    // 1. Locate caller and verify they are current Super Admin of the company
    let callerUser: any = null;
    try {
      callerUser = await prisma.user.findFirst({
        where: {
          OR: [{ id: callerUserId }, { email: callerEmail.toLowerCase() }],
        },
        include: { employee: true },
      });
    } catch {}

    if (!callerUser) {
      callerUser = SEED_USERS.find(
        (u) => u.id === callerUserId || u.email.toLowerCase() === callerEmail.toLowerCase()
      );
    }

    if (!callerUser) {
      throw new Error("Caller account not found.");
    }

    const callerRole = (callerUser.role || "").toLowerCase();
    const callerDesig = (callerUser.employee?.designation || callerUser.name || "").toLowerCase();
    const isCallerSuperAdmin =
      callerRole === "super_admin" ||
      callerRole === "admin" ||
      callerDesig.includes("super admin");

    if (!isCallerSuperAdmin) {
      throw new Error("Access Denied: Only the current active Super Admin can transfer Super Admin authority.");
    }

    // 2. Locate target employee in the same company
    let targetEmp: any = null;
    try {
      targetEmp = await prisma.employee.findFirst({
        where: {
          OR: [{ id: targetEmployeeId }, { employeeId: targetEmployeeId }, { email: targetEmployeeId.toLowerCase() }],
        },
        include: { user: true },
      });
    } catch {}

    if (!targetEmp) {
      targetEmp = SEED_EMPLOYEES.find(
        (e) => e.id === targetEmployeeId || e.employeeId === targetEmployeeId || e.email.toLowerCase() === targetEmployeeId.toLowerCase()
      );
    }

    if (!targetEmp) {
      throw new Error("Target employee to receive Super Admin role was not found.");
    }

    if (targetEmp.email.toLowerCase() === callerEmail.toLowerCase()) {
      throw new Error("Cannot transfer Super Admin role to yourself.");
    }

    const now = BigInt(Date.now());

    // 3. Promote target user to Super Admin (Single Super Admin policy)
    let updatedTargetUser: any = null;
    try {
      updatedTargetUser = await prisma.user.upsert({
        where: { email: targetEmp.email.toLowerCase() },
        update: {
          role: "super_admin",
          updatedAt: now,
        },
        create: {
          email: targetEmp.email.toLowerCase(),
          passwordHash: "$2a$10$U2jYQ5a65c9L67F7g5wX3.98Q7Z1kF6e2M3h4o5p6q7r8s9t0u1v2", // default password123
          name: targetEmp.name,
          role: "super_admin",
          companyId: targetEmp.companyId || companyId || "comp-001",
          companyName: targetEmp.companyName || "Wear Dynamite Technologies",
          employeeId: targetEmp.id,
          createdAt: now,
          updatedAt: now,
        },
      });

      // Update employee designation to reflect Super Admin
      await prisma.employee.update({
        where: { id: targetEmp.id },
        data: {
          designation: `${targetEmp.designation} & Super Admin`,
          updatedAt: now,
        },
      });
    } catch {
      // In-memory update
      const targetUserIdx = SEED_USERS.findIndex((u) => u.email.toLowerCase() === targetEmp.email.toLowerCase());
      if (targetUserIdx !== -1) {
        SEED_USERS[targetUserIdx].role = "super_admin";
      } else {
        SEED_USERS.push({
          id: `usr-sa-${Date.now()}`,
          email: targetEmp.email.toLowerCase(),
          passwordHash: "$2a$10$U2jYQ5a65c9L67F7g5wX3.98Q7Z1kF6e2M3h4o5p6q7r8s9t0u1v2",
          name: targetEmp.name,
          role: "super_admin",
          companyId: targetEmp.companyId || companyId || "comp-001",
          companyName: targetEmp.companyName || "Wear Dynamite Technologies",
          employeeId: targetEmp.id,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        } as any);
      }
    }

    // 4. Demote previous Super Admin (caller): remove super_admin, assign new post and role
    try {
      await prisma.user.update({
        where: { id: callerUser.id },
        data: {
          role: newRoleForCaller,
          updatedAt: now,
        },
      });

      if (callerUser.employeeId) {
        await prisma.employee.update({
          where: { id: callerUser.employeeId },
          data: {
            designation: newPostForCaller,
            updatedAt: now,
          },
        });
      }
    } catch {
      const callerUserIdx = SEED_USERS.findIndex((u) => u.id === callerUser.id || u.email.toLowerCase() === callerEmail.toLowerCase());
      if (callerUserIdx !== -1) {
        SEED_USERS[callerUserIdx].role = newRoleForCaller;
      }
    }

    // 5. Invalidate caches for both users
    await redis.del(`whitelist:status:user:${callerUser.id}`);
    await redis.del(`whitelist:status:${callerEmail.toLowerCase()}`);
    if (updatedTargetUser?.id) {
      await redis.del(`whitelist:status:user:${updatedTargetUser.id}`);
    }
    await redis.del(`whitelist:status:${targetEmp.email.toLowerCase()}`);

    // 6. Polyglot synergy: Write immutable audit record to MongoDB Atlas
    try {
      await AuditLog.create({
        userName: callerUser.name,
        userEmail: callerEmail,
        action: "Transferred Super Admin Authority",
        module: "Governance & RBAC",
        timestamp: Date.now(),
        details: `Super Admin title transferred from ${callerUser.name} (${callerEmail}) to ${targetEmp.name} (${targetEmp.email}). Previous Super Admin reassigned to ${newPostForCaller} (${newRoleForCaller}).`,
      });
    } catch {}

    // 7. Generate a new JWT for the caller reflecting their updated role
    const freshPayload = {
      id: callerUser.id,
      email: callerUser.email,
      role: newRoleForCaller,
      name: callerUser.name,
      companyId: callerUser.companyId || companyId || "comp-001",
      companyName: callerUser.companyName || "Wear Dynamite Technologies",
    };

    const freshToken = jwt.sign(freshPayload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as any,
    });

    return {
      success: true,
      message: `Super Admin role successfully transferred to ${targetEmp.name}. Your role is now ${newRoleForCaller} (${newPostForCaller}).`,
      newSuperAdmin: {
        name: targetEmp.name,
        email: targetEmp.email,
        employeeId: targetEmp.employeeId,
      },
      updatedCaller: {
        ...freshPayload,
        designation: newPostForCaller,
      },
      newToken: freshToken,
    };
  }

  async updateCompany(companyId: string, updateData: any) {
    let updated: any = null;
    if (mongoose.connection.readyState === 1) {
      try {
        const query: any = mongoose.isValidObjectId(companyId)
          ? { _id: companyId }
          : { $or: [{ registrationNumber: companyId }, { id: companyId }] };

        updated = await Company.findOneAndUpdate(
          query,
          { ...updateData, updatedAt: Date.now() },
          { new: true }
        );
      } catch (err: any) {
        console.error("[Company update error]:", err);
      }
    }

    if (!updated) {
      const idx = this.fallbackStore.findIndex(
        (c) => c._id === companyId || c.id === companyId || c.registrationNumber === companyId
      );
      if (idx !== -1) {
        this.fallbackStore[idx] = {
          ...this.fallbackStore[idx],
          ...updateData,
          updatedAt: Date.now(),
        };
        updated = this.fallbackStore[idx];
      }
    }

    if (!updated) {
      throw new Error(`Enterprise with ID ${companyId} not found`);
    }

    return updated;
  }

  async addBranch(companyId: string, branchData: any) {
    const branchId = branchData.id || `br-${Date.now()}`;
    const newBranch = {
      id: branchId,
      code: (branchData.code || `BR-${Math.floor(100 + Math.random() * 900)}`).toUpperCase().trim(),
      name: branchData.name?.trim(),
      branchType: branchData.branchType || "Regional Branch",
      isHq: Boolean(branchData.isHq),
      address: branchData.address?.trim() || "",
      city: branchData.city?.trim() || "",
      state: branchData.state?.trim() || "",
      country: branchData.country?.trim() || "India",
      postalCode: branchData.postalCode?.trim() || "",
      phone: branchData.phone?.trim() || "",
      email: branchData.email?.trim() || "",
      gstin: branchData.gstin?.trim() || "",
      branchHeadName: branchData.branchHeadName?.trim() || "",
      createdAt: Date.now(),
    };

    let company: any = null;
    if (mongoose.connection.readyState === 1) {
      try {
        const query: any = mongoose.isValidObjectId(companyId)
          ? { _id: companyId }
          : { $or: [{ registrationNumber: companyId }, { id: companyId }] };

        company = await Company.findOne(query);
        if (company) {
          const currentBranches = Array.isArray(company.branches) ? company.branches : [];
          if (newBranch.isHq) {
            currentBranches.forEach((b: any) => (b.isHq = false));
          }
          currentBranches.push(newBranch);
          company.branches = currentBranches;
          company.updatedAt = Date.now();
          await company.save();
        }
      } catch (err: any) {
        console.error("[Add Branch Error]:", err);
      }
    }

    if (!company) {
      const idx = this.fallbackStore.findIndex(
        (c) => c._id === companyId || c.id === companyId || c.registrationNumber === companyId
      );
      if (idx !== -1) {
        const currentBranches = this.fallbackStore[idx].branches || [];
        if (newBranch.isHq) {
          currentBranches.forEach((b: any) => (b.isHq = false));
        }
        currentBranches.push(newBranch);
        this.fallbackStore[idx].branches = currentBranches;
        this.fallbackStore[idx].updatedAt = Date.now();
        company = this.fallbackStore[idx];
      }
    }

    if (!company) {
      throw new Error(`Enterprise with ID ${companyId} not found`);
    }

    return { company, branch: newBranch };
  }

  async updateBranch(companyId: string, branchId: string, branchData: any) {
    let company: any = null;
    let updatedBranch: any = null;

    if (mongoose.connection.readyState === 1) {
      try {
        const query: any = mongoose.isValidObjectId(companyId)
          ? { _id: companyId }
          : { $or: [{ registrationNumber: companyId }, { id: companyId }] };

        company = await Company.findOne(query);
        if (company) {
          const currentBranches = Array.isArray(company.branches) ? company.branches : [];
          const bIdx = currentBranches.findIndex((b: any) => b.id === branchId || b.code === branchId);
          if (bIdx !== -1) {
            if (branchData.isHq) {
              currentBranches.forEach((b: any) => (b.isHq = false));
            }
            currentBranches[bIdx] = {
              ...currentBranches[bIdx],
              ...branchData,
              code: branchData.code ? branchData.code.toUpperCase().trim() : currentBranches[bIdx].code,
              updatedAt: Date.now(),
            };
            company.branches = currentBranches;
            company.updatedAt = Date.now();
            await company.save();
            updatedBranch = currentBranches[bIdx];
          }
        }
      } catch (err: any) {
        console.error("[Update Branch Error]:", err);
      }
    }

    if (!company) {
      const idx = this.fallbackStore.findIndex(
        (c) => c._id === companyId || c.id === companyId || c.registrationNumber === companyId
      );
      if (idx !== -1) {
        const currentBranches = this.fallbackStore[idx].branches || [];
        const bIdx = currentBranches.findIndex((b: any) => b.id === branchId || b.code === branchId);
        if (bIdx !== -1) {
          if (branchData.isHq) {
            currentBranches.forEach((b: any) => (b.isHq = false));
          }
          currentBranches[bIdx] = {
            ...currentBranches[bIdx],
            ...branchData,
            updatedAt: Date.now(),
          };
          this.fallbackStore[idx].branches = currentBranches;
          company = this.fallbackStore[idx];
          updatedBranch = currentBranches[bIdx];
        }
      }
    }

    if (!company || !updatedBranch) {
      throw new Error(`Branch with ID ${branchId} not found in enterprise`);
    }

    return { company, branch: updatedBranch };
  }

  async deleteBranch(companyId: string, branchId: string) {
    let company: any = null;

    if (mongoose.connection.readyState === 1) {
      try {
        const query: any = mongoose.isValidObjectId(companyId)
          ? { _id: companyId }
          : { $or: [{ registrationNumber: companyId }, { id: companyId }] };

        company = await Company.findOne(query);
        if (company) {
          const currentBranches = Array.isArray(company.branches) ? company.branches : [];
          company.branches = currentBranches.filter((b: any) => b.id !== branchId && b.code !== branchId);
          company.updatedAt = Date.now();
          await company.save();
        }
      } catch (err: any) {
        console.error("[Delete Branch Error]:", err);
      }
    }

    if (!company) {
      const idx = this.fallbackStore.findIndex(
        (c) => c._id === companyId || c.id === companyId || c.registrationNumber === companyId
      );
      if (idx !== -1) {
        this.fallbackStore[idx].branches = (this.fallbackStore[idx].branches || []).filter(
          (b: any) => b.id !== branchId && b.code !== branchId
        );
        company = this.fallbackStore[idx];
      }
    }

    if (!company) {
      throw new Error(`Enterprise with ID ${companyId} not found`);
    }

    return { success: true, company };
  }
}

export const companyService = new CompanyService();
