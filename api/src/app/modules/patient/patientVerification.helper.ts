import { Patient } from "@prisma/client";
import prisma from "../../../shared/prisma";
import bcrypt from 'bcryptjs';
import { EmailtTransporter } from "../../../helpers/emailTransporter";
import * as path from "path";
import config from "../../../config";
import moment from "moment";
const { v4: uuidv4 } = require('uuid');

export const sendVerificationEmail = async (data: Patient) => {
    const currentUrl = process.env.NODE_ENV === 'production' ? config.backendLiveUrl : config.backendLocalUrl;
    const uniqueString = uuidv4() + data.id;
    const uniqueStringHashed = await bcrypt.hashSync(uniqueString, 12);
    const url = `${currentUrl}user/verify/${data.id}/${uniqueString}`
    const expiresDate = moment().add(6, 'hours')
    await prisma.userVerfication.create({
        data: {
            userId: data.id,
            expiresAt: expiresDate.toDate(),
            uniqueString: uniqueStringHashed
        }
    })
    
    const pathName = path.join(__dirname, '../../../../template/verify.html')
    const obj = { link: url };
    const subject = "Email Verification"
    const toMail = data.email;
    await EmailtTransporter({ pathName, replacementObj: obj, toMail, subject })
}
