import { prisma } from "../config/prisma";

async function main() {
  const users = await prisma.user.findMany({
    where: {
      email: {
        contains: "dynamite",
        mode: "insensitive"
      }
    }
  });
  console.log("DYNAMITE USERS IN POSTGRESQL:", users);
}

main().catch(console.error).finally(() => prisma.$disconnect());



