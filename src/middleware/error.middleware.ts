import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors && { errors: err.errors }),
    });
  }

//  invalid jason body 
  if (err.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ success: false, message: "Invalid JSON body" });
  }

  // error handle for uniqe data like email 
  if (err.code === "23505") {
    return res
      .status(409)
      .json({ success: false, message: "Resource already exists" });
  }

  // server error 
  console.error(err);
  return res
    .status(500)
    .json({ success: false, message: "Internal Server Error" });
};
