import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const patients = await prisma.patient.findMany({});
  console.log(JSON.stringify(patients,  , 2));
}
main().finally(() => prisma.$disconnect());
