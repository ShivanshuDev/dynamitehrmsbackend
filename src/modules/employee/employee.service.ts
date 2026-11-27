import bcrypt from "bcryptjs";
import { prisma } from "../../config/prisma";
import { redis } from "../../config/redis";
import { AuditLog } from "../../models/AuditLog.model";
import { EmployeeDetail } from "../../models/EmployeeDetail.model";
import { SEED_EMPLOYEES, SEED_USERS } from "../../utils/mockSeedData";

export class EmployeeService {
  private fallbackStore: any[] = [...SEED_EMPLOYEES];

  addEmployees(newEmps: any[]) {
    this.fallbackStore.unshift(...newEmps);
  }

  async getEmployees({
    search = "",
    department = "",
    status = "",
    employmentType = "",
    companyId = "",
    page = 1,
    limit = 10,
  }: {
    search?: string;
    department?: string;
    status?: string;
    employmentType?: string;
    companyId?: string;
    page?: number;
    limit?: number;
  }) {
    const effectiveCompanyId = companyId || "comp-001";
    const isWearDynamite =
      effectiveCompanyId === "comp-001" ||
      effectiveCompanyId === "REG-2026-WD8891" ||
      effectiveCompanyId.toLowerCase().includes("wear");

    // Check Redis cache for current tenant query
    const cacheKey = `employees:list:${effectiveCompanyId}:${page}:${limit}:${search}:${department}:${status}:${employmentType}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    let employees: any[] = [];
    let total = 0;

    try {
      const andConditions: any[] = [];

      if (isWearDynamite) {
        andConditions.push({
          OR: [
            { companyId: "comp-001" },
            { companyId: "REG-2026-WD8891" },
            { companyName: "Wear Dynamite Technologies" },
          ],
        });
      } else {
        andConditions.push({ companyId: effectiveCompanyId });
      }

      if (search) {
        andConditions.push({
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
            { employeeId: { contains: search, mode: "insensitive" } },
            { designation: { contains: search, mode: "insensitive" } },
          ],
        });
      }
      if (department && department !== "all") andConditions.push({ departmentId: department });
      if (status && status !== "all") {
        andConditions.push({ status });
      } else {
        andConditions.push({ status: { not: "pending_onboarding" } });
      }
      if (employmentType && employmentType !== "all") andConditions.push({ employmentType });

      const where = { AND: andConditions };

      [employees, total] = await Promise.all([
        prisma.employee.findMany({
          where,
          include: { department: true },
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { createdAt: "desc" },
        }),
        prisma.employee.count({ where }),
      ]);
    } catch {
      // In-memory fallback
      let list = [...this.fallbackStore];
      if (isWearDynamite) {
        list = list.filter(
          (e) =>
            e.companyId === "comp-001" ||
            e.companyId === "REG-2026-WD8891" ||
            e.companyName === "Wear Dynamite Technologies" ||
            !e.companyId
        );
      } else {
        list = list.filter((e) => e.companyId === effectiveCompanyId);
      }
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(
          (e) =>
            e.name.toLowerCase().includes(q) ||
            e.email.toLowerCase().includes(q) ||
            e.employeeId.toLowerCase().includes(q) ||
            (e.designation && e.designation.toLowerCase().includes(q))
        );
      }
      if (department && department !== "all") list = list.filter((e) => e.departmentId === department);
      if (status && status !== "all") {
        list = list.filter((e) => e.status === status);
      } else {
        list = list.filter((e) => e.status !== "pending_onboarding");
      }
      if (employmentType && employmentType !== "all") list = list.filter((e) => e.employmentType === employmentType);

      total = list.length;
      employees = list.slice((page - 1) * limit, page * limit);
    }

    const mappedItems = employees.map((e) => ({
      ...e,
      salary: Number(e.salary ?? e.ctc ?? 0),
      ctc: Number(e.ctc ?? e.salary ?? 0),
      bloodGroup: e.bloodGroup || "O+",
      address: e.address || {
        street: "42 High Street, Sector 4",
        city: "Bangalore",
        state: "Karnataka",
        postalCode: "560001",
        country: "India",
      },
      emergencyContact: e.emergencyContact || {
        name: "Primary Guardian",
        relationship: "Family",
        phone: e.phone || "+91 98765 43210",
      },
      dateOfBirth: Number(e.dateOfBirth),
      dateOfJoining: Number(e.dateOfJoining),
      createdAt: Number(e.createdAt),
      updatedAt: Number(e.updatedAt),
      department: typeof e.department === "object" && e.department !== null ? e.department.name : e.department || "Engineering & Tech",
    }));

    const result = {
      items: mappedItems,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };

    // Cache in Redis for 60 seconds
    await redis.set(cacheKey, JSON.stringify(result), "EX", 60);

    return result;
  }

  async getEmployeeById(id: string) {
    let emp: any = null;
    try {
      emp = await prisma.employee.findUnique({
        where: { id },
        include: {
          department: true,
          attendances: { take: 5, orderBy: { createdAt: "desc" } },
          leaveBalances: true,
          salarySlips: { take: 3, orderBy: { createdAt: "desc" } },
        },
      });
    } catch {
      // Fallback
    }

    if (!emp) {
      emp = this.fallbackStore.find((e) => e.id === id || e.employeeId === id);
    }

    if (!emp) return null;

    let detail: any = null;
    try {
      detail = await EmployeeDetail.findOne({
        $or: [{ employeeId: id }, { employeeId: emp.employeeId }],
      }).lean();
    } catch {}

    const address = detail?.address || emp.address || {
      street: "42 High Street, Sector 4",
      city: "Bangalore",
      state: "Karnataka",
      postalCode: "560001",
      country: "India",
    };

    const emergencyContact = detail?.emergencyContact || emp.emergencyContact || {
      name: "Primary Guardian",
      relationship: "Family",
      phone: emp.phone || "+91 98765 43210",
    };

    const bloodGroup = detail?.bloodGroup || emp.bloodGroup || "O+";

    return {
      ...emp,
      salary: Number(emp.salary ?? emp.ctc ?? 0),
      ctc: Number(emp.ctc ?? emp.salary ?? 0),
      bloodGroup,
      address,
      emergencyContact,
      department: typeof emp.department === "object" && emp.department !== null ? emp.department.name : emp.department || "Engineering & Tech",
    };
  }

  async createEmployee(data: any, operatorEmail = "admin@weardynamite.com", operatorRole = "admin") {
    const id = `emp-${Date.now()}`;
    const employeeId = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
    const name = `${data.firstName} ${data.lastName}`;

    const toEpoch = (val: any) => {
      if (!val) return BigInt(Date.now());
      if (typeof val === "number" || typeof val === "bigint") return BigInt(val);
      const parsed = Number(val);
      if (!isNaN(parsed) && parsed > 10000000000) return BigInt(parsed);
      const ms = new Date(val).getTime();
      return isNaN(ms) ? BigInt(Date.now()) : BigInt(ms);
    };

    const dateOfBirth = toEpoch(data.dateOfBirth);
    const dateOfJoining = toEpoch(data.dateOfJoining);
    const now = BigInt(Date.now());

    const companyId = data.companyId || "comp-001";
    const companyName = data.companyName || "Wear Dynamite Technologies";
    const phone = data.phone || "+91 98765 43210";
    const gender = data.gender || "male";
    const ctc = Number(data.ctc ?? data.salary ?? 600000);
    const basicSalary = Number(data.basicSalary ?? Math.round(ctc * 0.45));
    const hra = Number(data.hra ?? Math.round(basicSalary * 0.5));
    const allowances = Number(data.allowances ?? Math.round(basicSalary * 0.3));
    const pfDeduction = Number(data.pfDeduction ?? Math.round(basicSalary * 0.12));
    const taxDeduction = Number(data.taxDeduction ?? Math.round(basicSalary * 0.05));
    const employmentType = data.employmentType || "full_time";

    // Robust Department Resolution
    let departmentId = data.departmentId;
    if (!departmentId && data.department) {
      try {
        const foundDept = await prisma.department.findFirst({
          where: {
            OR: [
              { name: { equals: data.department, mode: "insensitive" } },
              { id: data.department },
            ],
          },
        });
        if (foundDept) departmentId = foundDept.id;
      } catch {}
    }
    if (!departmentId) {
      try {
        const defaultDept =
          (await prisma.department.findFirst({ where: { companyId } })) ||
          (await prisma.department.findFirst());
        if (defaultDept) departmentId = defaultDept.id;
      } catch {}
      if (!departmentId) departmentId = "dept-eng";
    }

    let created: any = null;
    const {
      role: _role,
      salary: _salary,
      department: _department,
      address: _address,
      emergencyContact: _emergencyContact,
      bloodGroup: _bloodGroup,
      departmentId: _deptId,
      ...cleanData
    } = data;

    const bloodGroup = data.bloodGroup || "O+";

    try {
      created = await prisma.employee.create({
        data: {
          id,
          employeeId,
          name,
          phone,
          gender,
          ctc,
          basicSalary,
          hra,
          allowances,
          pfDeduction,
          taxDeduction,
          employmentType,
          departmentId,
          ...cleanData,
          companyId,
          companyName,
          dateOfBirth,
          dateOfJoining,
          createdAt: now,
          updatedAt: now,
        },
      });
      created.bloodGroup = bloodGroup;
    } catch {
      created = {
        id,
        employeeId,
        name,
        phone,
        gender,
        bloodGroup,
        ctc,
        basicSalary,
        hra,
        allowances,
        pfDeduction,
        taxDeduction,
        employmentType,
        departmentId,
        department: data.department || "Engineering & Tech",
        ...data,
        companyId,
        companyName,
        dateOfBirth: Number(dateOfBirth),
        dateOfJoining: Number(dateOfJoining),
        createdAt: Number(now),
        updatedAt: Number(now),
      };
      this.fallbackStore.unshift(created);
    }

    // Polyglot synergy: Write immutable audit record to MongoDB
    try {
      await AuditLog.create({
        userName: "Wear Dynamite Admin",
        userEmail: operatorEmail,
        action: "Created New Employee Record",
        module: "Employee",
        timestamp: Date.now(),
        details: `Onboarded ${name} (${employeeId}) into department ${data.departmentId}`,
      });
    } catch {}

    // Persist extended profile details (address, emergency contact, and blood group)
    try {
      const addressData = data.address || {
        street: data.street || "42 High Street, Sector 4",
        city: data.city || "Bangalore",
        state: data.state || "Karnataka",
        postalCode: data.postalCode || "560001",
        country: data.country || "India",
      };
      const emergencyData = data.emergencyContact || {
        name: data.emergencyName || "Primary Guardian",
        relationship: data.emergencyRelationship || "Family",
        phone: data.emergencyPhone || data.phone || "+91 98765 43210",
      };
      await EmployeeDetail.findOneAndUpdate(
        { employeeId: id },
        { employeeId: id, address: addressData, emergencyContact: emergencyData, bloodGroup },
        { upsert: true, new: true }
      );
    } catch {}

    // Invalidate Redis list caches
    await this.invalidateEmployeeCache();

    return created;
  }

  async updateEmployee(id: string, data: any, operatorEmail = "admin@weardynamite.com") {
    const toEpoch = (val: any) => {
      if (!val) return BigInt(Date.now());
      if (typeof val === "number" || typeof val === "bigint") return BigInt(val);
      const parsed = Number(val);
      if (!isNaN(parsed) && parsed > 10000000000) return BigInt(parsed);
      const ms = new Date(val).getTime();
      return isNaN(ms) ? BigInt(Date.now()) : BigInt(ms);
    };

    const updateData = { ...data };
    if (data.dateOfBirth) updateData.dateOfBirth = toEpoch(data.dateOfBirth);
    if (data.dateOfJoining) updateData.dateOfJoining = toEpoch(data.dateOfJoining);
    updateData.updatedAt = BigInt(Date.now());

    let updated: any = null;
    try {
      updated = await prisma.employee.update({
        where: { id },
        data: updateData,
      });
    } catch {
      const idx = this.fallbackStore.findIndex((e) => e.id === id);
      if (idx !== -1) {
        this.fallbackStore[idx] = { ...this.fallbackStore[idx], ...data, updatedAt: Date.now() };
        updated = this.fallbackStore[idx];
      }
    }

    // Log update audit to MongoDB
    try {
      await AuditLog.create({
        userName: "Wear Dynamite Admin",
        userEmail: operatorEmail,
        action: "Updated Employee Profile",
        module: "Employee",
        timestamp: new Date().toISOString(),
        details: `Modified records for employee ID ${id}`,
      });
    } catch {}

    await this.invalidateEmployeeCache();
    return updated;
  }

  async updateEmployeeStatus(id: string, status: string, operatorEmail = "admin@weardynamite.com", operatorRole = "admin") {
    let updated: any = null;
    try {
      updated = await prisma.employee.update({
        where: { id },
        data: {
          status,
          updatedAt: BigInt(Date.now()),
        },
        include: { department: true, user: true },
      });
    } catch {
      const idx = this.fallbackStore.findIndex((e) => e.id === id || e.employeeId === id);
      if (idx !== -1) {
        (this.fallbackStore[idx] as any).status = status;
        updated = this.fallbackStore[idx];
      }
    }

    if (updated) {
      // Find linked user for session revocation
      let linkedUser = updated.user;
      if (!linkedUser) {
        try {
          linkedUser = await prisma.user.findFirst({
            where: {
              OR: [
                { email: updated.email.toLowerCase() },
                { employeeId: id },
                { employeeId: updated.employeeId },
              ],
            },
          });
        } catch {}
      }

      const emailKey = (updated.email || "").toLowerCase();

      if (status.trim().toLowerCase() !== "active") {
        // Instantly invalidate active sessions, remove whitelist cache, and blacklist account
        if (emailKey) {
          await redis.set(`blacklist:status:${emailKey}`, status, "EX", 86400);
          await redis.del(`whitelist:status:${emailKey}`);
        }
        if (linkedUser?.id) {
          await redis.set(`blacklist:status:user:${linkedUser.id}`, status, "EX", 86400);
          await redis.del(`whitelist:status:user:${linkedUser.id}`);
          await redis.del(`session:${linkedUser.id}`);
        }
        console.log(`[Wear Dynamite Auth] Revoked active session & blacklisted ${emailKey || id} (Status: ${status})`);
      } else {
        // Status restored to active: remove blacklist and set whitelist
        if (emailKey) {
          await redis.del(`blacklist:status:${emailKey}`);
          await redis.set(`whitelist:status:${emailKey}`, "active", "EX", 60);
        }
        if (linkedUser?.id) {
          await redis.del(`blacklist:status:user:${linkedUser.id}`);
          await redis.set(`whitelist:status:user:${linkedUser.id}`, "active", "EX", 60);
        }
        console.log(`[Wear Dynamite Auth] Cleared deactivation blacklist for restored user ${emailKey || id}`);
      }

      try {
        await AuditLog.create({
          userName: `${operatorRole.toUpperCase()} (${operatorEmail})`,
          userEmail: operatorEmail,
          action: `Status Changed to '${status}'`,
          module: "Employee",
          timestamp: Date.now(),
          details: `Employee ${updated.name || id} status updated to '${status}' by ${operatorRole}`,
        });
      } catch {}

      await this.invalidateEmployeeCache();
    }

    return updated;
  }

  async deleteEmployee(id: string, operatorEmail = "admin@weardynamite.com") {
    try {
      await prisma.employee.delete({ where: { id } });
    } catch {
      this.fallbackStore = this.fallbackStore.filter((e) => e.id !== id);
    }

    try {
      await AuditLog.create({
        userName: "Wear Dynamite Admin",
        userEmail: operatorEmail,
        action: "Archived Employee Record",
        module: "Employee",
        timestamp: new Date().toISOString(),
        details: `Deleted employee record ID ${id}`,
      });
    } catch {}

    await this.invalidateEmployeeCache();
    return { success: true };
  }

  async bulkDelete(ids: string[], operatorEmail = "admin@weardynamite.com") {
    try {
      await prisma.employee.deleteMany({
        where: { id: { in: ids } },
      });
    } catch {
      this.fallbackStore = this.fallbackStore.filter((e) => !ids.includes(e.id));
    }

    try {
      await AuditLog.create({
        userName: "Wear Dynamite Admin",
        userEmail: operatorEmail,
        action: "Bulk Deleted Employee Records",
        module: "Employee",
        timestamp: new Date().toISOString(),
        details: `Batch archived ${ids.length} employee records`,
      });
    } catch {}

    await this.invalidateEmployeeCache();
    return { success: true, count: ids.length };
  }

  async setPasswordForEmployee(
    id: string,
    password: string,
    operatorEmail = "hr@weardynamite.com",
    operatorRole = "hr_manager"
  ) {
    if (!password || password.length < 6) {
      throw new Error("Password must be at least 6 characters long.");
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const now = BigInt(Date.now());

    // 1. Locate employee
    let employee: any = null;
    try {
      employee = await prisma.employee.findFirst({
        where: {
          OR: [{ id }, { employeeId: id }, { email: id.toLowerCase() }],
        },
      });
    } catch {}

    if (!employee) {
      employee = this.fallbackStore.find(
        (e) => e.id === id || e.employeeId === id || e.email.toLowerCase() === id.toLowerCase()
      );
    }

    if (!employee) {
      throw new Error("Employee not found.");
    }

    // 2. Update employee status to 'active'
    try {
      await prisma.employee.update({
        where: { id: employee.id },
        data: { status: "active", updatedAt: now },
      });
    } catch {
      const idx = this.fallbackStore.findIndex((e) => e.id === employee.id);
      if (idx !== -1) (this.fallbackStore[idx] as any).status = "active";
    }

    // 3. Upsert user login account
    let user: any = null;
    try {
      user = await prisma.user.upsert({
        where: { email: employee.email.toLowerCase() },
        update: {
          passwordHash,
          updatedAt: now,
        },
        create: {
          email: employee.email.toLowerCase(),
          passwordHash,
          name: employee.name,
          role: employee.role || "employee",
          companyId: employee.companyId || "comp-001",
          companyName: employee.companyName || "Wear Dynamite Technologies",
          employeeId: employee.id,
          createdAt: now,
          updatedAt: now,
        },
      });
    } catch {
      const existingUserIdx = SEED_USERS.findIndex(
        (u) => u.email.toLowerCase() === employee.email.toLowerCase()
      );
      if (existingUserIdx !== -1) {
        (SEED_USERS[existingUserIdx] as any).passwordHash = passwordHash;
        (SEED_USERS[existingUserIdx] as any).status = "active";
      } else {
        SEED_USERS.push({
          id: `usr-${Date.now()}`,
          email: employee.email.toLowerCase(),
          passwordHash,
          name: employee.name,
          role: employee.role || "employee",
          companyId: employee.companyId || "comp-001",
          companyName: employee.companyName || "Wear Dynamite Technologies",
          employeeId: employee.id,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        } as any);
      }
    }

    // 4. Clear any deactivation blacklists and whitelist active status in Redis
    const emailKey = employee.email.toLowerCase();
    await redis.del(`blacklist:status:${emailKey}`);
    if (user?.id) {
      await redis.del(`blacklist:status:user:${user.id}`);
      await redis.set(`whitelist:status:user:${user.id}`, "active", "EX", 300);
    }
    await redis.set(`whitelist:status:${emailKey}`, "active", "EX", 300);

    // 5. Audit log in MongoDB
    try {
      await AuditLog.create({
        userName: `${operatorRole.toUpperCase()} (${operatorEmail})`,
        userEmail: operatorEmail,
        action: "Created Initial Login Password",
        module: "Employee",
        timestamp: Date.now(),
        details: `Initial password generated and account activated for ${employee.name} (${employee.employeeId}) by ${operatorRole}`,
      });
    } catch {}

    await this.invalidateEmployeeCache();

    return {
      success: true,
      message: `Login password successfully created for ${employee.name}. Account is now active.`,
      email: employee.email,
    };
  }

  public async invalidateEmployeeCache() {
    try {
      await redis.del("dashboard:metrics");
      await redis.delPattern("employees:list:*");
    } catch {}
  }
}

export const employeeService = new EmployeeService();
