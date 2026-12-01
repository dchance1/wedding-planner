import { Request, Response } from "express";
import { prisma } from "../../lib/prisma";

export const getLiveness = (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
};

export const getReadiness = async (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "no-store");

  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Database timeout")), 2000),
      ),
    ]);

    res.status(200).json({
      status: "ok",
      database: "connected",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: "error",
      database: "unreachable",
      timestamp: new Date().toISOString(),
    });
  }
};
