import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const doctors = await prisma.doctor.count();
  const patients = await prisma.patient.count();
  const appointments = await prisma.appointments.count();
  const payments = await prisma.payment.findMany({
    include: { appointment: true }
  });

  console.log('--- SYSTEM STATS ---');
  console.log('Total Doctors:', doctors);
  console.log('Total Patients:', patients);
  console.log('Total Appointments:', appointments);
  console.log('Total Payments recorded:', payments.length);
  
  if (payments.length > 0) {
    const totalRevenue = payments.reduce((sum, p) => sum + (Number(p.totalAmount) || 0), 0);
    console.log('Total Revenue: $', totalRevenue);
  }

  const recentAppointments = await prisma.appointments.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    select: { trackingId: true, firstName: true, lastName: true, status: true }
  });
  console.log('Recent Appointments:', JSON.stringify(recentAppointments, null, 2));
}

main().finally(() => prisma.$disconnect());
