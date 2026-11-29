import type { Request, Response } from "express";
import { AppError, type ErrorDetail } from "../../utils/AppError";
import { bookingService } from "./booking,service";
import { parseId } from "../../utils/parseId";


 const bookTickets = async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const { event_id, tickets_booked } = req.body ?? {};
  const errors: ErrorDetail[] = [];

  if (
    typeof event_id !== "number" ||
    !Number.isInteger(event_id) ||
    event_id <= 0
  ) {
    errors.push({
      field: "event_id",
      message: "event_id must be a positive integer",
    });
  }
  if (
    typeof tickets_booked !== "number" ||
    !Number.isInteger(tickets_booked) ||
    tickets_booked < 1
  ) {
    errors.push({ field: "tickets_booked", message: "Must be at least 1" });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  const booking = await bookingService.createBookingIntoDB(
    req.user.id,
    event_id,
    tickets_booked,
  );

  res.status(201).json({
    success: true,
    message: "Tickets booked successfully",
    data: booking,
  });
};

 const getUserBookings = async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const bookings = await bookingService.getUserBookingsFromDB(req.user.id);

  res.status(200).json({
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

 const cancelBooking = async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const id = parseId(req.params.id);
  const booking = await bookingService.cancelBookingIntoDB(id, req.user.id);

  res.status(200).json({
    success: true,
    message: "Booking cancelled successfully",
    data: booking,
  });
};


export const bookingController = {
  bookTickets,
  getUserBookings,
  cancelBooking,
};