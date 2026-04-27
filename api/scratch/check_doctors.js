const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkDoctors() {
  try {
    const count = await prisma.doctor.count();
    console.log(`Doctor count: ${count}`);
    const doctors = await prisma.doctor.findMany({ take: 5 });
    console.log('Sample doctors:', JSON.stringify(doctors, null, 2));
  } catch (err) {
    console.error('Error checking doctors:', err);
  } finally {
    await prisma.$disconnect();
  }
}

checkDoctors();
