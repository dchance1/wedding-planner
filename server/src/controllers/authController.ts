import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";

// Register a new user
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body ?? {};

    // Validate input
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      res.status(400).json({
        message: "Name, email, and password are required.",
      });
      return;
    }

    //Clean input
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    // validate email and password length
    if (!cleanName || cleanName.length > 100) {
      res.status(400).json({
        message: "Name must be between 1 and 100 characters.",
      });
      return;
    }

    if (
      cleanEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      res.status(400).json({
        message: "Please provide a valid email address.",
      });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({
        message: "Password must be at least 8 characters.",
      });
      return;
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      res.status(400).json({
        message: "Password cannot exceed 72 bytes.",
      });
      return;
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existingUser) {
      res.status(409).json({
        message: "Email is already registered.",
      });
      return;
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      message: "User registered successfully.",
      user,
    });
  } catch (error) {
    // Handle concurrent registrations using the same email
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        message: "Email is already registered.",
      });
      return;
    }

    console.error("Registration error:", error);

    res.status(500).json({
      message: "Internal server error.",
    });
  }
};
