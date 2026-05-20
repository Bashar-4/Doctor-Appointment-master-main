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
        const email = 'Danishriz8287@gmail.com';
        const password = yield bcryptjs_1.default.hash('password123', 12);
        const userId = 'patient-id-anwar';
        // Create Patient
        const patient = yield prisma.patient.create({
            data: {
                id: userId,
                firstName: 'Anwar',
                lastName: 'Rizwan',
                email: email,
            }
        });
        // Create Auth
        yield prisma.auth.create({
            data: {
                email: email,
                password: password,
                role: client_1.UserRole.patient,
                userId: userId
            }
        });
        // Link the existing anonymous appointment to this patient
        yield prisma.appointments.updateMany({
            where: { email: email },
            data: { patientId: userId }
        });
        console.log(`Patient account created for ${email}. password: password123`);
        console.log('Linked existing appointments to this account.');
    });
}
main().finally(() => prisma.$disconnect());
