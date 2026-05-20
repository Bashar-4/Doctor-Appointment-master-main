"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.AppointmentService = void 0;
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const apiError_1 = __importDefault(require("../../../errors/apiError"));
const http_status_1 = __importDefault(require("http-status"));
const moment_1 = __importDefault(require("moment"));
const emailTransporter_1 = require("../../../helpers/emailTransporter");
const path = __importStar(require("path"));
const config_1 = __importDefault(require("../../../config"));
const createAppointment = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0;
    const { patientInfo, payment } = payload;
    if (patientInfo.patientId) {
        const isUserExist = yield prisma_1.default.patient.findUnique({
            where: {
                id: patientInfo.patientId
            }
        });
        if (!isUserExist) {
            patientInfo['patientId'] = null;
        }
    }
    const isDoctorExist = yield prisma_1.default.doctor.findUnique({
        where: {
            id: patientInfo.doctorId
        }
    });
    if (!isDoctorExist) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Doctor Account is not found !!');
    }
    patientInfo['paymentStatus'] = client_1.paymentStatus.paid;
    const result = yield prisma_1.default.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        var _a, _b;
        const previousAppointment = yield tx.appointments.findFirst({
            orderBy: { createdAt: 'desc' },
            take: 1
        });
        const appointmentLastNumber = ((_a = previousAppointment === null || previousAppointment === void 0 ? void 0 : previousAppointment.trackingId) !== null && _a !== void 0 ? _a : '').slice(-3);
        const lastDigit = (Number(appointmentLastNumber) + 1 || 0).toString().padStart(3, '0');
        // Trcking Id To be ==> First 3 Letter Of User  + current year + current month + current day + unique number (Matched Previous Appointment).
        const first3DigitName = (_b = patientInfo === null || patientInfo === void 0 ? void 0 : patientInfo.firstName) === null || _b === void 0 ? void 0 : _b.slice(0, 3).toUpperCase();
        const year = (0, moment_1.default)().year();
        const month = ((0, moment_1.default)().month() + 1).toString().padStart(2, '0');
        const day = ((0, moment_1.default)().dayOfYear()).toString().padStart(2, '0');
        const trackingId = first3DigitName + year + month + day + lastDigit || '001';
        patientInfo['trackingId'] = trackingId;
        const appointment = yield tx.appointments.create({
            data: patientInfo,
            include: {
                doctor: true,
                patient: true
            }
        });
        const { paymentMethod, paymentType } = payment;
        const docFee = Number(isDoctorExist.price);
        const vat = (15 / 100) * (docFee + 10);
        if (appointment.id) {
            yield tx.payment.create({
                data: {
                    appointmentId: appointment.id,
                    bookingFee: 10,
                    paymentMethod: paymentMethod,
                    paymentType: paymentType,
                    vat: vat,
                    DoctorFee: docFee,
                    totalAmount: (vat + docFee),
                }
            });
        }
        return appointment;
    }));
    const pathName = path.join(__dirname, '../../../../template/appointment.html');
    const appointmentObj = {
        created: (0, moment_1.default)(result.createdAt).format('LL'),
        trackingId: result.trackingId,
        patientType: result.patientType,
        status: result.status,
        paymentStatus: result.paymentStatus,
        prescriptionStatus: result.prescriptionStatus,
        scheduleDate: (0, moment_1.default)(result.scheduleDate).format('LL'),
        scheduleTime: result.scheduleTime,
        doctorImg: (_a = result === null || result === void 0 ? void 0 : result.doctor) === null || _a === void 0 ? void 0 : _a.img,
        doctorFirstName: (_b = result === null || result === void 0 ? void 0 : result.doctor) === null || _b === void 0 ? void 0 : _b.firstName,
        doctorLastName: (_c = result === null || result === void 0 ? void 0 : result.doctor) === null || _c === void 0 ? void 0 : _c.lastName,
        specialization: (_d = result === null || result === void 0 ? void 0 : result.doctor) === null || _d === void 0 ? void 0 : _d.specialization,
        designation: (_e = result === null || result === void 0 ? void 0 : result.doctor) === null || _e === void 0 ? void 0 : _e.designation,
        college: (_f = result === null || result === void 0 ? void 0 : result.doctor) === null || _f === void 0 ? void 0 : _f.college,
        patientImg: (_h = (_g = result === null || result === void 0 ? void 0 : result.patient) === null || _g === void 0 ? void 0 : _g.img) !== null && _h !== void 0 ? _h : '',
        patientfirstName: (_k = (_j = result === null || result === void 0 ? void 0 : result.patient) === null || _j === void 0 ? void 0 : _j.firstName) !== null && _k !== void 0 ? _k : 'N/A',
        patientLastName: (_m = (_l = result === null || result === void 0 ? void 0 : result.patient) === null || _l === void 0 ? void 0 : _l.lastName) !== null && _m !== void 0 ? _m : 'N/A',
        dateOfBirth: ((_o = result === null || result === void 0 ? void 0 : result.patient) === null || _o === void 0 ? void 0 : _o.dateOfBirth) ? (0, moment_1.default)().diff((0, moment_1.default)((_p = result === null || result === void 0 ? void 0 : result.patient) === null || _p === void 0 ? void 0 : _p.dateOfBirth), 'years') : 'N/A',
        bloodGroup: (_r = (_q = result === null || result === void 0 ? void 0 : result.patient) === null || _q === void 0 ? void 0 : _q.bloodGroup) !== null && _r !== void 0 ? _r : 'N/A',
        city: (_t = (_s = result === null || result === void 0 ? void 0 : result.patient) === null || _s === void 0 ? void 0 : _s.city) !== null && _t !== void 0 ? _t : 'N/A',
        state: (_v = (_u = result === null || result === void 0 ? void 0 : result.patient) === null || _u === void 0 ? void 0 : _u.state) !== null && _v !== void 0 ? _v : 'N/A',
        country: (_x = (_w = result === null || result === void 0 ? void 0 : result.patient) === null || _w === void 0 ? void 0 : _w.country) !== null && _x !== void 0 ? _x : 'N/A'
    };
    const replacementObj = appointmentObj;
    const subject = `Appointment Confirm With Dr ${((_y = result === null || result === void 0 ? void 0 : result.doctor) === null || _y === void 0 ? void 0 : _y.firstName) + ' ' + ((_z = result === null || result === void 0 ? void 0 : result.doctor) === null || _z === void 0 ? void 0 : _z.lastName)} at ${result.scheduleDate} ${result.scheduleTime}`;
    const toMail = [result.email, (_0 = result.doctor) === null || _0 === void 0 ? void 0 : _0.email].filter(Boolean).join(',');
    (0, emailTransporter_1.EmailtTransporter)({ pathName, replacementObj, toMail, subject }).catch(err => console.error(err));
    return result;
});
const createAppointmentByUnAuthenticateUser = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const { patientInfo, payment } = payload;
    if (patientInfo.patientId) {
        const isUserExist = yield prisma_1.default.patient.findUnique({
            where: {
                id: patientInfo.patientId
            }
        });
        if (!isUserExist) {
            patientInfo['patientId'] = null;
        }
    }
    const result = yield prisma_1.default.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        const previousAppointment = yield tx.appointments.findFirst({
            orderBy: { createdAt: 'desc' },
            take: 1
        });
        const appointmentLastNumber = ((_a = previousAppointment === null || previousAppointment === void 0 ? void 0 : previousAppointment.trackingId) !== null && _a !== void 0 ? _a : '').slice(-3);
        const lastDigit = (Number(appointmentLastNumber) + 1).toString().padStart(3, '0');
        // Trcking Id To be ==> UNU - 'Un Authenticate User  + current year + current month + current day + unique number (Matched Previous Appointment).
        const year = (0, moment_1.default)().year();
        const month = ((0, moment_1.default)().month() + 1).toString().padStart(2, '0');
        const day = ((0, moment_1.default)().dayOfYear()).toString().padStart(2, '0');
        const trackingId = 'UNU' + year + month + day + lastDigit || '0001';
        patientInfo['trackingId'] = trackingId;
        const doctorIdForUnauth = patientInfo.doctorId || config_1.default.defaultAdminDoctor;
        patientInfo['doctorId'] = doctorIdForUnauth;
        const doctorForFee = yield tx.doctor.findUnique({ where: { id: doctorIdForUnauth } });
        if (!doctorForFee) {
            throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Doctor Account is not found !!');
        }
        const docFee = doctorForFee.price != null ? Number(doctorForFee.price) : 60;
        const appointment = yield tx.appointments.create({
            data: patientInfo,
            include: {
                doctor: true,
                patient: true
            }
        });
        const { paymentMethod, paymentType } = payment;
        const vat = (15 / 100) * (docFee + 10);
        if (appointment.id) {
            yield tx.payment.create({
                data: {
                    appointmentId: appointment.id,
                    bookingFee: 10,
                    paymentMethod: paymentMethod,
                    paymentType: paymentType,
                    vat: vat,
                    DoctorFee: docFee,
                    totalAmount: (vat + docFee),
                }
            });
        }
        return appointment;
    }));
    const appointmentObj = {
        created: (0, moment_1.default)(result.createdAt).format('LL'),
        trackingId: result.trackingId,
        patientType: result.patientType,
        status: result.status,
        paymentStatus: result.paymentStatus,
        prescriptionStatus: result.prescriptionStatus,
        scheduleDate: (0, moment_1.default)(result.scheduleDate).format('LL'),
        scheduleTime: result.scheduleTime,
    };
    const pathName = path.join(__dirname, '../../../../template/meeting.html');
    const replacementObj = appointmentObj;
    const subject = `Appointment Confirm at ${result.scheduleDate} ${result.scheduleTime}`;
    const toMail = `${result.email}`;
    (0, emailTransporter_1.EmailtTransporter)({ pathName, replacementObj, toMail, subject }).catch(err => console.error(err));
    return result;
});
const getAllAppointments = () => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.appointments.findMany({
        include: {
            payment: true,
            doctor: true,
            patient: true
        }
    });
    return result;
});
const getAppointment = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.appointments.findUnique({
        where: {
            id: id
        },
        include: {
            doctor: true,
            patient: true
        }
    });
    return result;
});
const getAppointmentByTrackingId = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = data;
    const result = yield prisma_1.default.appointments.findUnique({
        where: {
            trackingId: id
        },
        include: {
            doctor: {
                select: {
                    firstName: true,
                    lastName: true,
                    designation: true,
                    specialization: true,
                    college: true,
                    degree: true,
                    img: true,
                    email: true,
                    clinicAddress: true
                },
            },
            patient: {
                select: {
                    firstName: true,
                    lastName: true,
                    address: true,
                    city: true,
                    country: true,
                    state: true,
                    img: true,
                    email: true
                }
            }
        }
    });
    return result;
});
const getPatientAppointmentById = (user) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId } = user;
    const isPatient = yield prisma_1.default.patient.findUnique({
        where: {
            id: userId
        }
    });
    if (!isPatient) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Patient Account is not found !!');
    }
    const result = yield prisma_1.default.appointments.findMany({
        where: {
            OR: [
                { patientId: userId },
                { email: isPatient.email }
            ]
        },
        include: {
            doctor: true
        }
    });
    return result;
});
const getPaymentInfoViaAppintmentId = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.payment.findFirst({
        where: {
            appointmentId: id
        },
        include: {
            appointment: {
                include: {
                    patient: {
                        select: {
                            firstName: true,
                            lastName: true,
                            address: true,
                            country: true,
                            city: true
                        }
                    },
                    doctor: {
                        select: {
                            firstName: true,
                            lastName: true,
                            address: true,
                            country: true,
                            city: true
                        }
                    }
                }
            }
        }
    });
    return result;
});
const getPatientPaymentInfo = (user) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId } = user;
    const isUserExist = yield prisma_1.default.patient.findUnique({
        where: { id: userId }
    });
    if (!isUserExist) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Patient Account is not found !!');
    }
    const result = yield prisma_1.default.payment.findMany({
        where: { appointment: { patientId: isUserExist.id } },
        include: {
            appointment: {
                include: {
                    doctor: {
                        select: {
                            firstName: true,
                            lastName: true,
                            designation: true
                        }
                    }
                }
            }
        }
    });
    return result;
});
const getDoctorInvoices = (user) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId } = user;
    const isUserExist = yield prisma_1.default.doctor.findUnique({
        where: { id: userId }
    });
    if (!isUserExist) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Doctor Account is not found !!');
    }
    const result = yield prisma_1.default.payment.findMany({
        where: { appointment: { doctorId: isUserExist.id } },
        include: {
            appointment: {
                include: {
                    patient: {
                        select: {
                            firstName: true,
                            lastName: true
                        }
                    }
                }
            }
        }
    });
    return result;
});
const deleteAppointment = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.appointments.delete({
        where: {
            id: id
        }
    });
    return result;
});
const updateAppointment = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.appointments.update({
        data: payload,
        where: {
            id: id
        }
    });
    return result;
});
//doctor Side
const getDoctorAppointmentsById = (user, filter) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId } = user;
    const isDoctor = yield prisma_1.default.doctor.findUnique({
        where: {
            id: userId
        }
    });
    if (!isDoctor) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Doctor Account is not found !!');
    }
    let andCondition = { doctorId: userId };
    if (filter.sortBy == 'today') {
        const today = (0, moment_1.default)().startOf('day').format('YYYY-MM-DD HH:mm:ss');
        const tomorrow = (0, moment_1.default)(today).add(1, 'days').format('YYYY-MM-DD HH:mm:ss');
        andCondition.scheduleDate = {
            gte: today,
            lt: tomorrow
        };
    }
    if (filter.sortBy == 'upcoming') {
        const upcomingDate = (0, moment_1.default)().startOf('day').add(1, 'days').format('YYYY-MM-DD HH:mm:ss');
        andCondition.scheduleDate = {
            gte: upcomingDate
        };
    }
    const whereConditions = andCondition ? andCondition : {};
    const result = yield prisma_1.default.appointments.findMany({
        where: whereConditions,
        include: {
            patient: true,
            prescription: {
                select: {
                    id: true
                }
            }
        }
    });
    return result;
});
const getDoctorPatients = (user) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId } = user;
    const isDoctor = yield prisma_1.default.doctor.findUnique({
        where: {
            id: userId
        }
    });
    if (!isDoctor) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Doctor Account is not found !!');
    }
    const patients = yield prisma_1.default.appointments.findMany({
        where: {
            doctorId: userId
        },
        distinct: ['patientId']
    });
    //extract patients from the appointments table
    const patientIds = patients.map(appointment => appointment.patientId);
    const patientList = yield prisma_1.default.patient.findMany({
        where: {
            id: {
                // @ts-ignore
                in: patientIds
            }
        }
    });
    return patientList;
});
const updateAppointmentByDoctor = (user, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId } = user;
    const isDoctor = yield prisma_1.default.doctor.findUnique({
        where: {
            id: userId
        }
    });
    if (!isDoctor) {
        throw new apiError_1.default(http_status_1.default.NOT_FOUND, 'Doctor Account is not found !!');
    }
    const result = yield prisma_1.default.appointments.update({
        where: {
            id: payload.id
        },
        data: payload
    });
    return result;
});
exports.AppointmentService = {
    createAppointment,
    getAllAppointments,
    getAppointment,
    deleteAppointment,
    updateAppointment,
    getPatientAppointmentById,
    getDoctorAppointmentsById,
    updateAppointmentByDoctor,
    getDoctorPatients,
    getPaymentInfoViaAppintmentId,
    getPatientPaymentInfo,
    getDoctorInvoices,
    createAppointmentByUnAuthenticateUser,
    getAppointmentByTrackingId
};
