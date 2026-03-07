import { Request, Response } from 'express';
import prisma from '../prisma';

export const getUserProfile = async (req: Request, res: Response) => {
    try {
        const { username } = req.params;

        const user = await prisma.user.findUnique({
            where: { username },
            select: {
                username: true,
                profileImage: true,
                bio: true,
                joinDate: true,
                _count: {
                    select: { builds: { where: { isPublic: true } } }
                }
            }
        });

        if (!user) return res.status(404).json({ message: "User not found" });

        return res.json({ profile: user });
    } catch (error) {
        console.error("getUserProfile error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getUserBuilds = async (req: Request, res: Response) => {
    try {
        const { username } = req.params;

        // Check if user exists
        const user = await prisma.user.findUnique({ where: { username } });
        if (!user) return res.status(404).json({ message: "User not found" });

        const builds = await prisma.build.findMany({
            where: {
                ownerId: user.id,
                isPublic: true
            },
            orderBy: { updatedAt: 'desc' }
        });

        const parsedBuilds = builds.map(b => ({
            ...b,
            components: JSON.parse(b.components)
        }));

        return res.json({ builds: parsedBuilds });
    } catch (error) {
        console.error("getUserBuilds error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};
