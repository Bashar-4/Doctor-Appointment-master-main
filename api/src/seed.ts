import { PrismaClient, UserRole, Day } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- STARTING COMPREHENSIVE CLEANUP ---');
  
  await prisma.medicine.deleteMany({});
  await prisma.prescription.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.appointments.deleteMany({});
  await prisma.reviews.deleteMany({});
  await prisma.blogs.deleteMany({});
  await prisma.favourites.deleteMany({});
  await prisma.scheduleDay.deleteMany({});
  await prisma.doctorTimeSlot.deleteMany({});
  await prisma.auth.deleteMany({});
  await prisma.doctor.deleteMany({});
  await prisma.patient.deleteMany({});

  console.log('Database wiped clean.');

  const doctorPassword = await bcrypt.hash('password123', 12);
  const adminPassword = await bcrypt.hash('admin123', 12);

  // Add Admin
  await prisma.auth.create({
    data: {
      email: 'admin@mediconnect.com',
      password: adminPassword,
      role: UserRole.admin,
      userId: 'admin-id-1'
    }
  });
  console.log('Admin account created: admin@mediconnect.com');

  const newDoctors = [
    { firstName: 'Bashar', lastName: 'Alam', specialization: 'Neurologist', email: 'bashar@mediconnect.com' },
    { firstName: 'Danish', lastName: 'Rizwan', specialization: 'Cardiologist', email: 'danish@mediconnect.com' },
    { firstName: 'Altamash', lastName: '', specialization: 'Orthopedic Surgeon', email: 'altamash@mediconnect.com' },
    { firstName: 'Abeer', lastName: 'Ashfaque', specialization: 'Homeopathic Physician', email: 'abeer@mediconnect.com' },
    { firstName: 'Alfishah', lastName: 'Roshan', specialization: 'Neurologist', email: 'alfishah@mediconnect.com' },
    { firstName: 'Yashkin', lastName: 'Fatima', specialization: 'Neurologist', email: 'yashkin@mediconnect.com' },
    { firstName: 'Zayn', lastName: '', specialization: 'Pediatrician', email: 'zayn@mediconnect.com' },
    { firstName: 'Syed', lastName: 'Aadil', specialization: 'Endocrinologist', email: 'aadil@mediconnect.com' },
    { firstName: 'Dr. Siddhartha', lastName: 'Sankar Biswar', specialization: 'Neurosurgeon', email: 'siddhartha@mediconnect.com' },
    { firstName: 'Fardin', lastName: 'Alam', specialization: 'Homeopathic Doctor', email: 'fardin@mediconnect.com' },
  ];

  const days: Day[] = [
    Day.saturday, Day.sunday, Day.monday, Day.tuesday, Day.wednesday, Day.thursday, Day.friday
  ];

  for (const doc of newDoctors) {
    const delhiLocations = [
      'Hauz Khas, Delhi',
      'Connaught Place, Delhi',
      'South Extension, Delhi',
      'Rohini, Delhi',
      'Dwarka, Delhi',
      'Janakpuri, Delhi',
      'Saket, Delhi',
      'Lajpat Nagar, Delhi',
      'Karol Bagh, Delhi',
      'Vasant Kunj, Delhi'
    ];

    const createdDoctor = await prisma.doctor.create({
      data: {
        firstName: doc.firstName,
        lastName: doc.lastName,
        email: doc.email,
        specialization: doc.specialization,
        verified: true,
        designation: doc.specialization,
        experience: '10',
        price: "60",
        city: 'Delhi',
        address: delhiLocations[newDoctors.indexOf(doc) % delhiLocations.length],
        country: 'India',
      },
    });

    await prisma.auth.create({
      data: {
        email: createdDoctor.email,
        password: doctorPassword,
        role: UserRole.doctor,
        userId: createdDoctor.id,
      },
    });

    // Add Time Slots for every day of the week
    for (const day of days) {
      await prisma.doctorTimeSlot.create({
        data: {
          doctorId: createdDoctor.id,
          day: day,
          maximumPatient: 20,
          timeSlot: {
            create: [
              { startTime: '08:00 AM', endTime: '12:00 PM' },
              { startTime: '01:00 PM', endTime: '05:00 PM' }
            ]
          }
        }
      });
    }
  }

  console.log('Seed completed successfully! 10 Doctors, 1 Admin, and Full Availability added.');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
