import type { Request, Response } from "express";
import { AppError, type ErrorDetail } from "../../utils/AppError";
import { authService } from "./auth.service";
import type { UserRole } from "../../types/express";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSignup = async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body ?? {};
  const errors: ErrorDetail[] = [];

  if (typeof name !== "string" || !name.trim()) {
    errors.push({ field: "name", message: "Name is required" });
  }
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: "email", message: "Valid email is required" });
  }
  if (typeof password !== "string" || password.length < 6) {
    errors.push({
      field: "password",
      message: "Password must be at least 6 characters",
    });
  }
  if (role !== undefined && role !== "attendee" && role !== "organizer") {
    errors.push({
      field: "role",
      message: "Role must be attendee or organizer",
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  const user = await authService.userSignupIntoDB({
    name: name.trim(),
    email: email.trim(),
    password,
    role: (role ?? "attendee") as UserRole,
  });

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });
};

const userLogin = async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};
  const errors: ErrorDetail[] = [];

  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: "email", message: "Valid email is required" });
  }
  if (typeof password !== "string" || !password) {
    errors.push({ field: "password", message: "Password is required" });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  const data = await authService.userLoginIntoDB({
    email: email.trim(),
    password,
  });

  res.status(200).json({
    success: true,
    message: "Login successful",
    data,
  });
};
export const authController = {
  userSignup,
  userLogin
}