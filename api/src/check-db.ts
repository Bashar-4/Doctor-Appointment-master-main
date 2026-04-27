import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
    console.log('--- DB Diagnostic ---');
    console.log('Admins (Auth role admin):', await prisma.auth.count({ where: { role: 'admin' } }));
    console.log('Doctors:', await prisma.doctor.count());
    console.log('Patients:', await prisma.patient.count());
    console.log('Appointments:', await prisma.appointments.count());
    console.log('Auth Records:', await prisma.auth.count());
    
    const latestAuth = await prisma.auth.findMany({ take: 5, orderBy: { id: 'desc' } });
    console.log('Latest Auth Emails:', latestAuth.map(a => a.email));

    const latestAppointments = await prisma.appointments.findMany({ take: 5, orderBy: { createdAt: 'desc' } });
    console.log('Latest Appointment IDs:', latestAppointments.map(a => a.id));

    await prisma.$disconnect();
}

check();
