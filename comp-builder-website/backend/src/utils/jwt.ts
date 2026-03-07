import jwt from 'jsonwebtoken';

const getSecret = () => process.env.JWT_SECRET || 'fallback_secret';

export const generateToken = (userId: string): string => {
    return jwt.sign({ userId }, getSecret(), { expiresIn: '7d' });
};

export const verifyToken = (token: string): { userId: string } | null => {
    try {
        const decoded = jwt.verify(token, getSecret()) as { userId: string };
        return decoded;
    } catch (e) {
        return null;
    }
};
