import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import prisma from '../prisma';

export const updateProfile = async (req: Request, res: Response) => {
    try {
        if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

        const { username, email, bio, profileImage } = req.body;

        // Check for unique conflicts if username or email are being changed
        if (username || email) {
            const conflict = await prisma.user.findFirst({
                where: {
                    NOT: { id: req.userId },
                    OR: [
                        username ? { username } : {},
                        email ? { email } : {}
                    ]
                }
            });

            if (conflict) {
                return res.status(400).json({ message: "Username or email is already taken" });
            }
        }

        const updated = await prisma.user.update({
            where: { id: req.userId },
            data: {
                ...(username && { username }),
                ...(email && { email }),
                ...(bio !== undefined && { bio }),
                ...(profileImage !== undefined && { profileImage })
            },
            select: {
                id: true,
                username: true,
                email: true,
                bio: true,
                profileImage: true,
                joinDate: true,
                buildsDefaultToPublic: true
            }
        });

        return res.json({ user: updated });
    } catch (error) {
        console.error("updateProfile error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const updatePassword = async (req: Request, res: Response) => {
    try {
        if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) return res.status(400).json({ message: "Missing fields" });

        const user = await prisma.user.findUnique({ where: { id: req.userId } });
        if (!user) return res.status(404).json({ message: "User not found" });

        const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!isMatch) return res.status(400).json({ message: "Incorrect current password" });

        const passwordHash = await bcrypt.hash(newPassword, 10);
        await prisma.user.update({
            where: { id: req.userId },
            data: { passwordHash }
        });

        return res.json({ message: "Password updated successfully" });
    } catch (error) {
        console.error("updatePassword error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const updatePrivacy = async (req: Request, res: Response) => {
    try {
        if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

        const { buildsDefaultToPublic } = req.body;
        if (buildsDefaultToPublic === undefined) return res.status(400).json({ message: "Missing field buildsDefaultToPublic" });

        const updated = await prisma.user.update({
            where: { id: req.userId },
            data: { buildsDefaultToPublic },
            select: { buildsDefaultToPublic: true }
        });

        return res.json({ buildsDefaultToPublic: updated.buildsDefaultToPublic });
    } catch (error) {
        console.error("updatePrivacy error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};
