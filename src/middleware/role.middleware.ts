import type { RequestHandler } from "express";
import { AppError } from "../utils/AppError";

export const roleMiddleware = (...allowedRoles: string[]): RequestHandler => {
  return  (req, res, next) => {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError("Forbidden: you do not have permission to perform this action", 403);
    }

    next();
  };

 
};