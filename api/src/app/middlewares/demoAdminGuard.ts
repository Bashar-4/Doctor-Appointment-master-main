import { NextFunction, Request, Response } from 'express';
import { Secret } from 'jsonwebtoken';
import config from '../../config';
import ApiError from '../../errors/apiError';
import { JwtHelper } from '../../helpers/jwtHelper';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Blocks POST/PATCH/PUT/DELETE for admin users with isDemo in JWT (read-only demo accounts).
 */
export const demoAdminGuard = (req: Request, res: Response, next: NextFunction) => {
    const raw = req.headers.authorization as string | undefined;
    
    // Allow safe methods or requests without a token (route-level auth will handle missing tokens)
    if (!raw || SAFE_METHODS.has(req.method)) {
        return next();
    }

    try {
        const payload = JwtHelper.verifyToken(raw, config.jwt.secret as Secret) as {
            role?: string;
            isDemo?: boolean;
        };

        if (payload.role === 'admin' && payload.isDemo === true) {
            return next(new ApiError(403, 'Demo admin accounts are read-only. You cannot create, update, or delete data.'));
        }
    } catch (e) {
        // Invalid or expired token — let route-level auth middleware return the appropriate error.
        // We don't block here because this middleware is global and some routes might be public.
    }

    return next();
};
