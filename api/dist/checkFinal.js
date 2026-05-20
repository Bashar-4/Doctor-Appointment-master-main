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
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        const doctors = yield prisma.doctor.count();
        const patients = yield prisma.patient.count();
        const appointments = yield prisma.appointments.count();
        const payments = yield prisma.payment.findMany({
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
        const recentAppointments = yield prisma.appointments.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: { trackingId: true, firstName: true, lastName: true, status: true }
        });
        console.log('Recent Appointments:', JSON.stringify(recentAppointments, null, 2));
    });
}
main().finally(() => prisma.$disconnect());
