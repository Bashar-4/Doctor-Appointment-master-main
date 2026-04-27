import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'Danishriz8287@gmail.com';
  const password = await bcrypt.hash('password123', 12);
  const userId = 'patient-id-anwar';

  // Create Patient
  const patient = await prisma.patient.create({
    data: {
      id: userId,
      firstName: 'Anwar',
      lastName: 'Rizwan',
      email: email,
    }
  });

  // Create Auth
  await prisma.auth.create({
    data: {
      email: email,
      password: password,
      role: UserRole.patient,
      userId: userId
    }
  });

  // Link the existing anonymous appointment to this patient
  await prisma.appointments.updateMany({
    where: { email: email },
    data: { patientId: userId }
  });

  console.log(`Patient account created for ${email}. password: password123`);
  console.log('Linked existing appointments to this account.');
}

main().finally(() => prisma.$disconnect());
