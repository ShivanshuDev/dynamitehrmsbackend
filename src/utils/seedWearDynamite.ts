import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { prisma } from "../config/prisma";
import { env } from "../config/env";
import { Company } from "../models/Company.model";

async function main() {
  console.log("🚀 Starting Seeding for Wear Dynamite Technologies...");

  // 1. Connect MongoDB
  await mongoose.connect(env.MONGODB_URI);
  console.log("✔ Connected to MongoDB Atlas");

  // 2. Seed Company in MongoDB
  const compId = "comp-dynamite";
  const companyImages = [
    "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80",
  ];

  await Company.findOneAndUpdate(
    { gstNumber: "29AADCD1234F1Z5" },
    {
      companyName: "Wear Dynamite Technologies Pvt Ltd",
      gstNumber: "29AADCD1234F1Z5",
      mobileNumber: "+91 80 4999 8800",
      email: "contact@weardynamite.com",
      websiteLink: "https://weardynamite.com",
      address: "402, Embassy Golf Links, Domlur, Bangalore, Karnataka 560071",
      companyLogo: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=150&auto=format&fit=crop&q=80",
      companyImages,
      directorName: "Shivanshu Mishra",
      ceoName: "Shivanshu Mishra",
      ctoName: "Shivanshu Mishra",
      cooName: "Aditya Roy",
      boardMembers: [
        { name: "Shivanshu Mishra", designation: "Founder & Lead Architect" },
        { name: "Aditya Roy", designation: "Co-Founder & COO" },
      ],
      panNumber: "AADCD1234F",
      registrationNumber: "CIN-U72200KA2022PTC156789",
      businessSector: "5. Information Technology (IT)",
      businessCategory: "Artificial Intelligence, Cloud & Enterprise SaaS",
      sectorKey: "information_technology",
      description: "Next-Generation Global Enterprise Workforce Intelligence, Payroll Automation, and Cloud Infrastructure Solutions.",
      rulesRegulations: "Core hours 09:30-18:30 IST. Hybrid flexi-work policy. Zero-tolerance harassment policy.",
      timing: "09:30 AM - 06:30 PM",
      superAdminEmail: "superadmin@weardynamite.com",
      branches: [
        { id: "branch-blr-01", code: "WD-BLR", name: "Bangalore Global Technology HQ", city: "Bangalore", state: "Karnataka", phone: "+91 80 4999 8801", isHq: true },
        { id: "branch-hyd-02", code: "WD-HYD", name: "Hyderabad Cyber Innovation Center", city: "Hyderabad", state: "Telangana", phone: "+91 40 4999 8802", isHq: false },
        { id: "branch-mum-03", code: "WD-MUM", name: "Mumbai Commercial Hub", city: "Mumbai", state: "Maharashtra", phone: "+91 22 4999 8803", isHq: false },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    { upsert: true, new: true }
  );
  console.log("✔ Seeded Company in MongoDB Atlas: Wear Dynamite Technologies");

  // 3. Seed Departments in PostgreSQL
  const now = BigInt(Date.now());
  const deptEng = await prisma.department.upsert({
    where: { code: "WD-ENG" },
    update: { name: "Engineering & Architecture", companyId: compId, companyName: "Wear Dynamite Technologies" },
    create: {
      code: "WD-ENG",
      name: "Engineering & Architecture",
      headName: "Shivanshu Mishra",
      headEmail: "shivanshu.mishra@weardynamite.com",
      annualBudget: 50000000,
      color: "indigo",
      companyId: compId,
      companyName: "Wear Dynamite Technologies",
      createdAt: now,
      updatedAt: now,
    },
  });

  const deptHr = await prisma.department.upsert({
    where: { code: "WD-HR" },
    update: { name: "People Operations & HR", companyId: compId, companyName: "Wear Dynamite Technologies" },
    create: {
      code: "WD-HR",
      name: "People Operations & HR",
      headName: "Sneha Bansal",
      headEmail: "hr@weardynamite.com",
      annualBudget: 15000000,
      color: "emerald",
      companyId: compId,
      companyName: "Wear Dynamite Technologies",
      createdAt: now,
      updatedAt: now,
    },
  });

  console.log("✔ Seeded Departments in PostgreSQL: WD-ENG, WD-HR");

  // 4. Seed Employees & Users in PostgreSQL
  const passwordHash = await bcrypt.hash("password123", 10);

  const employees = [
    {
      id: "emp-wd-1001",
      employeeId: "WD-1001",
      firstName: "Shivanshu",
      lastName: "Mishra",
      name: "Shivanshu Mishra",
      email: "shivanshu.mishra@weardynamite.com",
      phone: "+91 98765 43210",
      gender: "male",
      dateOfBirth: BigInt(Date.parse("1994-08-15")),
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      departmentId: deptEng.id,
      designation: "Chief Technology Officer & Lead Architect",
      employmentType: "full_time",
      status: "active",
      dateOfJoining: BigInt(Date.parse("2022-01-10")),
      managerName: "Board of Directors",
      workLocation: "Bangalore Global Technology HQ",
      ctc: 4800000,
      basicSalary: 200000,
      hra: 100000,
      allowances: 100000,
      pfDeduction: 24000,
      taxDeduction: 30000,
      role: "admin",
    },
    {
      id: "emp-wd-1002",
      employeeId: "WD-1002",
      firstName: "Super",
      lastName: "Admin",
      name: "Super Admin",
      email: "superadmin@weardynamite.com",
      phone: "+91 98765 00001",
      gender: "male",
      dateOfBirth: BigInt(Date.parse("1992-05-20")),
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      departmentId: deptEng.id,
      designation: "Executive Director & Super Administrator",
      employmentType: "full_time",
      status: "active",
      dateOfJoining: BigInt(Date.parse("2022-01-10")),
      managerName: "Board of Directors",
      workLocation: "Bangalore Global Technology HQ",
      ctc: 4500000,
      basicSalary: 180000,
      hra: 90000,
      allowances: 105000,
      pfDeduction: 21600,
      taxDeduction: 27000,
      role: "admin",
    },
    {
      id: "emp-wd-1003",
      employeeId: "WD-1003",
      firstName: "Sneha",
      lastName: "Bansal",
      name: "Sneha Bansal",
      email: "hr@weardynamite.com",
      phone: "+91 98765 00002",
      gender: "female",
      dateOfBirth: BigInt(Date.parse("1996-03-12")),
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      departmentId: deptHr.id,
      designation: "Head of People Operations & HR",
      employmentType: "full_time",
      status: "active",
      dateOfJoining: BigInt(Date.parse("2022-06-01")),
      managerName: "Super Admin",
      workLocation: "Bangalore Global Technology HQ",
      ctc: 2400000,
      basicSalary: 100000,
      hra: 50000,
      allowances: 50000,
      pfDeduction: 12000,
      taxDeduction: 15000,
      role: "hr_manager",
    },
    {
      id: "emp-wd-1004",
      employeeId: "WD-1004",
      firstName: "Priya",
      lastName: "Sundaram",
      name: "Priya Sundaram",
      email: "employee@weardynamite.com",
      phone: "+91 98765 00003",
      gender: "female",
      dateOfBirth: BigInt(Date.parse("1998-11-25")),
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      departmentId: deptEng.id,
      designation: "Senior Full Stack Cloud Engineer",
      employmentType: "full_time",
      status: "active",
      dateOfJoining: BigInt(Date.parse("2023-02-15")),
      managerName: "Shivanshu Mishra",
      workLocation: "Bangalore Global Technology HQ",
      ctc: 2100000,
      basicSalary: 90000,
      hra: 45000,
      allowances: 40000,
      pfDeduction: 10800,
      taxDeduction: 13500,
      role: "employee",
    },
    {
      id: "emp-wd-1005",
      employeeId: "WD-1005",
      firstName: "Dynamite",
      lastName: "Admin",
      name: "Dynamite Admin",
      email: "admin@weardynamite.com",
      phone: "+91 98765 00004",
      gender: "male",
      dateOfBirth: BigInt(Date.parse("1991-09-09")),
      avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
      departmentId: deptEng.id,
      designation: "Principal Infrastructure Lead",
      employmentType: "full_time",
      status: "active",
      dateOfJoining: BigInt(Date.parse("2022-01-15")),
      managerName: "Super Admin",
      workLocation: "Bangalore Global Technology HQ",
      ctc: 3600000,
      basicSalary: 150000,
      hra: 75000,
      allowances: 75000,
      pfDeduction: 18000,
      taxDeduction: 22500,
      role: "admin",
    },
  ];

  for (const emp of employees) {
    const role = emp.role;
    const { role: _, ...empData } = emp;

    await prisma.employee.upsert({
      where: { email: emp.email },
      update: {
        ...empData,
        companyId: compId,
        companyName: "Wear Dynamite Technologies",
        updatedAt: now,
      },
      create: {
        ...empData,
        companyId: compId,
        companyName: "Wear Dynamite Technologies",
        createdAt: now,
        updatedAt: now,
      },
    });

    await prisma.user.upsert({
      where: { email: emp.email },
      update: {
        name: emp.name,
        role: role,
        avatar: emp.avatar,
        companyId: compId,
        companyName: "Wear Dynamite Technologies",
        passwordHash: passwordHash,
        updatedAt: now,
      },
      create: {
        id: `usr-${emp.id}`,
        email: emp.email,
        name: emp.name,
        role: role,
        avatar: emp.avatar,
        companyId: compId,
        companyName: "Wear Dynamite Technologies",
        passwordHash: passwordHash,
        employeeId: emp.id,
        createdAt: now,
        updatedAt: now,
      },
    });

    console.log(`   ✔ Seeded User & Employee: ${emp.email} (Role: ${role})`);
  }

  console.log("=================================================");
  console.log("🎉 ALL WEAR DYNAMITE DATA SUCCESSFULLY SEEDED!");
  console.log("Credentials for login:");
  console.log("  1. superadmin@weardynamite.com / password123 (Super Admin)");
  console.log("  2. hr@weardynamite.com          / password123 (HR Manager)");
  console.log("  3. employee@weardynamite.com    / password123 (Staff Member)");
  console.log("  4. admin@weardynamite.com       / password123 (Admin)");
  console.log("  5. shivanshu.mishra@weardynamite.com / password123 (CTO)");
  console.log("=================================================");

  await mongoose.disconnect();
  await prisma.$disconnect();
}

main().catch(console.error);
