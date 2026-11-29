import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { parseId } from "../../utils/parseId";
import { bookingService } from "./booking.service";

const bookTickets = async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const { event_id, tickets_booked } = req.body;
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
