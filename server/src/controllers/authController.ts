import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import {
  generateSessionToken,
  hashSessionToken,
  SESSION_COOKIE,
  SESSION_DURATION,
  sessionCookieOptions,
} from "../utils/session";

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

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body ?? {};

    // Validate input
    if (typeof email !== "string" || typeof password !== "string") {
      res.status(400).json({
        message: "Email and password are required.",
      });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    if (
      !cleanEmail ||
      cleanEmail.length > 254 ||
      !password ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      res.status(400).json({
        message: "Invalid email or password.",
      });
      return;
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    // Generic error prevents revealing account existence
    if (!user) {
      res.status(401).json({
        message: "Invalid email or password.",
      });
      return;
    }

    // Compare password against stored bcrypt hash
    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      res.status(401).json({
        message: "Invalid email or password.",
      });
      return;
    }

    // Generate session token
    const token = generateSessionToken();

    // Calculate expiration
    const expiresAt = new Date(Date.now() + SESSION_DURATION);

    // Save hashed session token in database
    await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash: hashSessionToken(token),
        expiresAt,
      },
    });

    // Send raw token as HTTP-only cookie
    res.cookie(SESSION_COOKIE, token, sessionCookieOptions);

    res.status(200).json({
      message: "Login successful.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Internal server error.",
    });
  }
};
