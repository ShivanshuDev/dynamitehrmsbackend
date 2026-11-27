import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma";

async function main() {
  console.log("🚀 Creating dedicated Platform Admin in PostgreSQL...");

  const passwordHash = await bcrypt.hash("AdminPassword123!", 10);
  const now = BigInt(Date.now());

  // Dedicated Platform Root Admin (Role: platform_admin)
  const adminEmail = "superadmin@dynamitehrms.admin";

  // Check if department exists
  let sysDept = await prisma.department.findFirst({ where: { code: "SYS-ADMIN" } });
  if (!sysDept) {
    sysDept = await prisma.department.create({
      data: {
        code: "SYS-ADMIN",
        name: "Platform Systems & Security",
        headName: "Platform SuperAdmin",
        headEmail: adminEmail,
        annualBudget: 10000000,
        color: "indigo",
        companyId: "platform-global",
        companyName: "Dynamite HRMS Global Platform",
        createdAt: now,
        updatedAt: now,
      },
    });
  }

  // 1. Upsert Employee first
  await prisma.employee.upsert({
    where: { email: adminEmail },
    update: {
      status: "active",
      companyId: "platform-global",
      companyName: "Dynamite HRMS Global Platform",
    },
    create: {
      id: "emp-platform-root-admin",
      employeeId: "PLATFORM-001",
      firstName: "Platform",
      lastName: "SuperAdmin",
      name: "Dynamite Platform SuperAdmin",
      email: adminEmail,
      phone: "+91 80 4000 0000",
      gender: "other",
      dateOfBirth: BigInt(Date.parse("1990-01-01")),
      designation: "Global Platform Super Administrator",
      departmentId: sysDept.id,
      employmentType: "full_time",
      status: "active",
      companyId: "platform-global",
      companyName: "Dynamite HRMS Global Platform",
      dateOfJoining: now,
      ctc: 5000000,
      basicSalary: 200000,
      hra: 100000,
      allowances: 100000,
      pfDeduction: 24000,
      taxDeduction: 30000,
      createdAt: now,
      updatedAt: now,
    },
  });

  // 2. Upsert User
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: "Dynamite Platform SuperAdmin",
      role: "platform_admin",
      passwordHash,
      companyId: "platform-global",
      companyName: "Dynamite HRMS Global Platform",
      updatedAt: now,
    },
    create: {
      email: adminEmail,
      name: "Dynamite Platform SuperAdmin",
      role: "platform_admin",
      passwordHash,
      companyId: "platform-global",
      companyName: "Dynamite HRMS Global Platform",
      createdAt: now,
      updatedAt: now,
    },
  });

  console.log("✔ Dedicated Platform Admin successfully created in PostgreSQL!");
  console.log(`   Email: ${adminEmail}`);
  console.log(`   Password: AdminPassword123!`);
  console.log(`   Role: platform_admin`);
}

main()
  .catch((e) => {
    console.error("Error creating Platform Admin:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
