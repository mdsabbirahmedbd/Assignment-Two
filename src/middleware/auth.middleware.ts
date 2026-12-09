import type { RequestHandler } from "express";
import { AppError } from "../utils/AppError";
import { jwtHelper } from "../utils/jwthelper";

export const authMiddleware: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header) 
    throw new AppError("Authentication required: token is missing", 401);
  

 
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : header.trim();

  if (!token) 
    throw new AppError("Authentication required: token is missing", 401);
  

  try {
    const decoded = jwtHelper.verifyToken(token) as { id?: number; role?: string };

    if (!decoded || typeof decoded !== "object" || !decoded.id || !decoded.role) {
      throw new Error("Invalid payload");
    }

    req.user = {
      id: decoded.id,
      role: decoded.role as "attendee" | "organizer",
    };
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  next();
};