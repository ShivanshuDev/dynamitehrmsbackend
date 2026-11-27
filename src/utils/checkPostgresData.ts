import { prisma } from "../config/prisma";

async function main() {
  const employees = await prisma.employee.findMany({ select: { id: true, companyId: true, firstName: true, lastName: true } });
  console.log(`TOTAL EMPLOYEES IN POSTGRESQL: ${employees.length}`);
  const perComp: Record<string, number> = {};
  employees.forEach((e) => {
    const cId = e.companyId ?? "unknown";
    perComp[cId] = (perComp[cId] || 0) + 1;
  });
  console.log("Employees per company:", perComp);
}

main().catch(console.error).finally(() => prisma.$disconnect());

