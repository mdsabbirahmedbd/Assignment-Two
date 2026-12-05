import type { RequestHandler } from "express";
import { AppError } from "../../utils/AppError";
import { authService } from "./auth.service";

const registerUser: RequestHandler = async (req, res) => {
  const { name, email, password, role } = req.body ?? {};

  if (!name || !email || !password) {
    throw new AppError("Validation Error", 400, [
      { field: "name/email/password", message: "name, email and password are required" },
    ]);
  }
  if (role !== undefined && role !== "attendee" && role !== "organizer") {
    throw new AppError("Validation Error", 400, [
      { field: "role", message: "Role must be attendee or organizer" },
    ]);
  }

  const result = await authService.register({
    name,
    email,
    password,
    role: role ?? "attendee",
  });

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: result,
  });
};

const loginUser: RequestHandler = async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    throw new AppError("Validation Error", 400, [
      { field: "email/password", message: "email and password are required" },
    ]);
  }

  const data = await authService.login(email, password);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data,
  });
};

export const authController = { registerUser, loginUser };