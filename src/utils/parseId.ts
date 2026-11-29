import { AppError } from "./AppError.js";

export const parseId = (value: unknown): number => {
  if (typeof value !== "string" || !/^\d+$/.test(value) || Number(value) <= 0) {
    throw new AppError(400, "Invalid ID parameter");
  }
  return Number(value);
};
