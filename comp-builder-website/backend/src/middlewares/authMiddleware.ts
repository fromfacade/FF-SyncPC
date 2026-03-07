import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';

// Define the custom property on Request
declare module 'express-serve-static-core' {
    interface Request {
        userId?: string;
    }
}

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: 'Unauthorized - No token provided' });
    }

    const decoded = verifyToken(token);

    if (!decoded) {
        return res.status(401).json({ message: 'Unauthorized - Invalid token' });
    }

    req.userId = decoded.userId;
    next();
};
