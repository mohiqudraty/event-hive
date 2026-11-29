import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  date: z
    .string()
    .refine(
      (val) => !Number.isNaN(Date.parse(val)),
      "Valid ISO date is required",
    ),
  location: z.string().trim().min(1, "Location is required"),
  total_seats: z
    .number()
    .int("total_seats must be a positive integer")
    .positive("total_seats must be a positive integer"),
  price: z.number().min(0, "price must be 0 or greater"),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one updatable field is required",
  });
