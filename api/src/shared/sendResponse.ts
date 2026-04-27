import { Response } from "express"

type IApiResponse<T> = {
    statusCode: number;
    success: boolean;
    message?: string;
    meta?: {
        page: number;
        limit: number;
        total: number;
    };
    data?: T |  
}

const sendResponse = <T>(res: Response, data: IApiResponse<T>): void => {
    const response = {
        statusCode: data.statusCode,
        success: data.success,
        message: data.message ||  ,
        meta: data.meta ||   || undefined,
        data: data.data ||   || undefined,
    }
    res.status(data.statusCode).json(response);
}
export default sendResponse;