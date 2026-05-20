import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const auth = await prisma.auth.findMany({});
  console.log(JSON.stringify(auth, null, 2));
}
main().finally(() => prisma.$disconnect());
