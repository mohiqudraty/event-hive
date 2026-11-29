import { Router } from "express";
import { authController } from "./auth.controller";
const router = Router();

// /api/1v / auth / signup;
router.post("/signup", authController.userSignup);
// /api/1v / auth / login;
router.post("/login",authController.userLogin);

export const  authRoute = router;