"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('--- STARTING COMPREHENSIVE CLEANUP ---');
        yield prisma.medicine.deleteMany({});
        yield prisma.prescription.deleteMany({});
        yield prisma.payment.deleteMany({});
        yield prisma.appointments.deleteMany({});
        yield prisma.reviews.deleteMany({});
        yield prisma.blogs.deleteMany({});
        yield prisma.favourites.deleteMany({});
        yield prisma.scheduleDay.deleteMany({});
        yield prisma.doctorTimeSlot.deleteMany({});
        yield prisma.auth.deleteMany({});
        yield prisma.doctor.deleteMany({});
        yield prisma.patient.deleteMany({});
        console.log('Database wiped clean.');
        const doctorPassword = yield bcryptjs_1.default.hash('password123', 12);
        const adminPassword = yield bcryptjs_1.default.hash('admin123', 12);
        // Add Admin
        yield prisma.auth.create({
            data: {
                email: 'admin@mediconnect.com',
                password: adminPassword,
                role: client_1.UserRole.admin,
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
        const days = [
            client_1.Day.saturday, client_1.Day.sunday, client_1.Day.monday, client_1.Day.tuesday, client_1.Day.wednesday, client_1.Day.thursday, client_1.Day.friday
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
            const createdDoctor = yield prisma.doctor.create({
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
            yield prisma.auth.create({
                data: {
                    email: createdDoctor.email,
                    password: doctorPassword,
                    role: client_1.UserRole.doctor,
                    userId: createdDoctor.id,
                },
            });
            // Add Time Slots for every day of the week
            for (const day of days) {
                yield prisma.doctorTimeSlot.create({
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
    });
}
main()
    .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
})
    .finally(() => __awaiter(void 0, void 0, void 0, function* () {
    yield prisma.$disconnect();
}));
