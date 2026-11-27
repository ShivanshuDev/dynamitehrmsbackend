import { prisma } from "../config/prisma";

async function main() {
  const companies = await prisma.company.findMany();
  console.log("COMPANIES IN POSTGRESQL:");
  console.log(companies.map((c) => ({ id: c.id, name: c.name, email: c.email })));

  const employees = await prisma.employee.findMany({ select: { id: true, companyId: true, firstName: true, lastName: true } });
  console.log(`TOTAL EMPLOYEES IN POSTGRESQL: ${employees.length}`);
  const perComp: Record<string, number> = {};
  employees.forEach((e) => {
    perComp[e.companyId] = (perComp[e.companyId] || 0) + 1;
  });
  console.log("Employees per company:", perComp);
}

main().catch(console.error).finally(() => prisma.$disconnect());
