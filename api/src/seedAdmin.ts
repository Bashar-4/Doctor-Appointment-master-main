import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@mediconnect.com';
  const password = await bcrypt.hash('admin123', 12);
  const userId = 'admin-id-main';

  // Create Auth
  await prisma.auth.upsert({
    where: { email: email },
    update: {},
    create: {
      email: email,
      password: password,
      role: UserRole.admin,
      userId: userId
    }
  });

  console.log(`Admin account created for ${email}. password: admin123`);
}

main().finally(() => prisma.$disconnect());
