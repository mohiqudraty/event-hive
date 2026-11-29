import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

import { AppError } from "../utils/AppError.js";
import type { JwtUserPayload, UserRole } from "../types/express.js";
import config from "../config/env.js";

export const auth = (...roles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    const header = req.headers.authorization;
    if (!header) {
      throw new AppError(401, "Unauthorized");
    }

    const token = header.startsWith("Bearer ")
      ? header.slice(7).trim()
      : header.trim();
    if (!token) {
      throw new AppError(401, "Unauthorized");
    }

    try {
      const decoded = jwt.verify(token, config.JWT_SECRET) as JwtUserPayload;
      req.user = { id: decoded.id, role: decoded.role };
    } catch {
      throw new AppError(401, "Invalid or expired token");
    }

    if (roles.length > 0 && !roles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden: Insufficient permissions");
    }

    next();
  };
};
