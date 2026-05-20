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
function check() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('--- DB Diagnostic ---');
        console.log('Admins (Auth role admin):', yield prisma.auth.count({ where: { role: 'admin' } }));
        console.log('Doctors:', yield prisma.doctor.count());
        console.log('Patients:', yield prisma.patient.count());
        console.log('Appointments:', yield prisma.appointments.count());
        console.log('Auth Records:', yield prisma.auth.count());
        const latestAuth = yield prisma.auth.findMany({ take: 5, orderBy: { id: 'desc' } });
        console.log('Latest Auth Emails:', latestAuth.map(a => a.email));
        const latestAppointments = yield prisma.appointments.findMany({ take: 5, orderBy: { createdAt: 'desc' } });
        console.log('Latest Appointment IDs:', latestAppointments.map(a => a.id));
        yield prisma.$disconnect();
    });
}
check();
