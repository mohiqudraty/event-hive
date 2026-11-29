import { Router } from "express";
import { authController } from "./auth.controller";
const router = Router();

// /api / v1 / auth / signup;
router.post("/signup", authController.userSignup);
// /api / v1 / auth / login;
router.post("/login",authController.userLogin);

export const  authRoute = router;