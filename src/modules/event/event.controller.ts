import type { Request, Response } from "express";
import { AppError, type ErrorDetail } from "../../utils/AppError";
import { parseId } from "../../utils/parseId";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const { title, description, category, date, location, total_seats, price } =
    req.body ?? {};
  const errors: ErrorDetail[] = [];

  if (typeof title !== "string" || !title.trim())
    errors.push({ field: "title", message: "Title is required" });
  if (typeof description !== "string" || !description.trim())
    errors.push({ field: "description", message: "Description is required" });
  if (typeof category !== "string" || !category.trim())
    errors.push({ field: "category", message: "Category is required" });
  if (typeof date !== "string" || Number.isNaN(Date.parse(date)))
    errors.push({ field: "date", message: "Valid ISO date is required" });
  if (typeof location !== "string" || !location.trim())
    errors.push({ field: "location", message: "Location is required" });
  if (
    typeof total_seats !== "number" ||
    !Number.isInteger(total_seats) ||
    total_seats <= 0
  )
    errors.push({
      field: "total_seats",
      message: "total_seats must be a positive integer",
    });
  if (typeof price !== "number" || Number.isNaN(price) || price < 0)
    errors.push({ field: "price", message: "price must be 0 or greater" });

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  const event = await eventService.createEventIntoDB({
    title: title.trim(),
    description: description.trim(),
    category: category.trim(),
    date,
    location: location.trim(),
    total_seats,
    price,
    organizer_id: req.user.id,
  });

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: event,
  });
};

const getAllEvents = async (req: Request, res: Response) => {
  const search =
    typeof req.query.search === "string" && req.query.search.trim()
      ? req.query.search.trim()
      : undefined;

  const events = await eventService.getAllEventsFromDB(search);

  res.status(200).json({
    success: true,
    message: "Events retrieved successfully",
    data: events,
  });
};

export const getSingleEvent = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  const event = await eventService.getEventByIdFromDB(id);

  res.status(200).json({
    success: true,
    message: "Event retrieved successfully",
    data: event,
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
};
