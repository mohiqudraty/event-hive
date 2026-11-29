import type { Request, Response } from "express";
import { authService } from "./auth.service";

const userSignup = async (req: Request, res: Response) => {
  const user = await authService.userSignupIntoDB(req.body);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });
};

const userLogin = async (req: Request, res: Response) => {
  const data = await authService.userLoginIntoDB(req.body);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data,
  });
};

export const authController = {
  userSignup,
  userLogin,
};
