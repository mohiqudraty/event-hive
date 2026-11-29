import { Router } from "express";
import { auth } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { bookingController } from "./booking.controller";
import { createBookingSchema } from "./booking.validation";

const router = Router();

router.post(
  "/",
  auth(),
  validate(createBookingSchema),
  bookingController.bookTickets,
);
router.get("/", auth(), bookingController.getUserBookings);
router.patch("/:id/cancel", auth(), bookingController.cancelBooking);

export const bookingRoute = router;
