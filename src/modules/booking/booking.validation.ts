import { z } from "zod";

export const createBookingSchema = z.object({
  event_id: z
    .number()
    .int("event_id must be a positive integer")
    .positive("event_id must be a positive integer"),
  tickets_booked: z
    .number()
    .int("Must be at least 1")
    .min(1, "Must be at least 1"),
});
