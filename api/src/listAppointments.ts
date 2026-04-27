import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const appointments = await prisma.appointments.findMany({
    include: { doctor: true, patient: true }
  });
  console.log(JSON.stringify(appointments, null, 2));
}
main().finally(() => prisma.$disconnect());
