"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sendResponse = (res, data) => {
    const response = {
        statusCode: data.statusCode,
        success: data.success,
        message: data.message ||  ,
        meta: data.meta ||   || undefined,
        data: data.data ||   || undefined,
    };
    res.status(data.statusCode).json(response);
};
exports.default = sendResponse;
