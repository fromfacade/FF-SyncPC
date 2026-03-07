import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import prisma from '../prisma';
import { generateToken } from '../utils/jwt';

// Helper to set cookie
const setTokenCookie = (res: Response, token: string) => {
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict', // Adjust this based on frontend/backend domains if needed
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
};

export const register = async (req: Request, res: Response) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        // Check if user exists
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email },
                    { username }
                ]
            }
        });

        if (existingUser) {
            return res.status(400).json({ message: "Username or email already in use" });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                username,
                email,
                passwordHash
            }
        });

        // Generate token and set cookie
        const token = generateToken(user.id);
        setTokenCookie(res, token);

        return res.status(201).json({
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage,
            }
        });

    } catch (error) {
        console.error("Register error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { username, password } = req.body; // allow login with email or username seamlessly
        
        if (!username || !password) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: username },
                    { username: username }
                ]
            }
        });

        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const isValidPassword = await bcrypt.compare(password, user.passwordHash);

        if (!isValidPassword) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = generateToken(user.id);
        setTokenCookie(res, token);

        return res.json({
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage,
            }
        });

    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const logout = (req: Request, res: Response) => {
    res.clearCookie('token');
    return res.json({ message: "Logged out successfully" });
};

export const getMe = async (req: Request, res: Response) => {
    try {
        // req.userId is set by authMiddleware
        const user = await prisma.user.findUnique({
            where: { id: req.userId }
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.json({
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage,
                bio: user.bio,
                joinDate: user.joinDate,
                buildsDefaultToPublic: user.buildsDefaultToPublic
            }
        });
    } catch (error) {
        console.error("GetMe error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};
