import httpStatus from "http-status";
import ApiError from "../../../errors/apiError";
import prisma from "../../../shared/prisma";
import { UserRole } from "@prisma/client";
import bcrypt from 'bcryptjs';

export const create = async (payload: any): Promise<any> => {
    try {
        const data = await prisma.$transaction(async (tx) => {
            const { password, ...othersData } = payload;

            const patient = await tx.patient.create({
                data: othersData,
            });

            if (patient) {
                // Check Email existing
                const existEmail = await tx.auth.findUnique({ where: { email: patient.email } });
                if (existEmail) {
                    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, "Email Already Exist !!")
                } else {
                    const auth = await tx.auth.create({
                        data: {
                            email: patient.email,
                            password: password && await bcrypt.hashSync(password, 12),
                            role: UserRole.patient,
                            userId: patient.id
                        },
                    });

                    return {
                        patient,
                        auth,
                    };
                }
            }
        });

        // Send verification email
        try {
            if (data?.patient) {
                const { sendVerificationEmail } = require('./patientVerification.helper');
                sendVerificationEmail(data.patient).catch((err: any) => console.error("Failed to send verification email asynchronously:", err));
            }
        } catch (error) {
            console.error("Failed to invoke verification email logic:", error);
        }

        return data;
    } catch (error: any) {
        throw new ApiError(httpStatus.BAD_REQUEST, error.message)
    }
};