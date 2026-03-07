import { Request, Response } from 'express';
import prisma from '../prisma';

export const createBuild = async (req: Request, res: Response) => {
    try {
        const { name, components, totalPrice, estimatedWattage, isPublic } = req.body;
        
        if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

        const build = await prisma.build.create({
            data: {
                name: name || "Untitled Build",
                totalPrice: totalPrice || 0,
                estimatedWattage: estimatedWattage || 0,
                isPublic: isPublic !== undefined ? isPublic : true,
                components: JSON.stringify(components || {}),
                ownerId: req.userId
            }
        });

        return res.status(201).json({ build });
    } catch (error) {
        console.error("createBuild error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getMyBuilds = async (req: Request, res: Response) => {
    try {
        if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

        const builds = await prisma.build.findMany({
            where: { ownerId: req.userId },
            orderBy: { updatedAt: 'desc' }
        });

        // Parse components back to JSON
        const parsedBuilds = builds.map(b => ({
            ...b,
            components: JSON.parse(b.components)
        }));

        return res.json({ builds: parsedBuilds });
    } catch (error) {
        console.error("getMyBuilds error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getBuildById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        
        const build = await prisma.build.findUnique({
            where: { id },
            include: { owner: { select: { username: true, profileImage: true } } }
        });

        if (!build) return res.status(404).json({ message: "Build not found" });

        // Check auth manually without failing if not logged in (to allow public view)
        const isOwner = req.userId === build.ownerId;

        if (!build.isPublic && !isOwner) {
            return res.status(403).json({ message: "Forbidden" });
        }

        return res.json({
            build: {
                ...build,
                components: JSON.parse(build.components)
            }
        });

    } catch (error) {
        console.error("getBuildById error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const updateBuild = async (req: Request, res: Response) => {
    try {
        if (!req.userId) return res.status(401).json({ message: "Unauthorized" });
        const { id } = req.params;
        const { name, components, totalPrice, estimatedWattage, isPublic } = req.body;

        const existing = await prisma.build.findUnique({ where: { id } });
        if (!existing) return res.status(404).json({ message: "Build not found" });
        if (existing.ownerId !== req.userId) return res.status(403).json({ message: "Forbidden" });

        const updated = await prisma.build.update({
            where: { id },
            data: {
                name: name !== undefined ? name : existing.name,
                totalPrice: totalPrice !== undefined ? totalPrice : existing.totalPrice,
                estimatedWattage: estimatedWattage !== undefined ? estimatedWattage : existing.estimatedWattage,
                isPublic: isPublic !== undefined ? isPublic : existing.isPublic,
                components: components ? JSON.stringify(components) : existing.components,
            }
        });

        return res.json({ build: { ...updated, components: JSON.parse(updated.components) } });

    } catch (error) {
        console.error("updateBuild error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const deleteBuild = async (req: Request, res: Response) => {
    try {
        if (!req.userId) return res.status(401).json({ message: "Unauthorized" });
        const { id } = req.params;

        const existing = await prisma.build.findUnique({ where: { id } });
        if (!existing) return res.status(404).json({ message: "Build not found" });
        if (existing.ownerId !== req.userId) return res.status(403).json({ message: "Forbidden" });

        await prisma.build.delete({ where: { id } });

        return res.json({ message: "Build deleted successfully" });

    } catch (error) {
        console.error("deleteBuild error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};
