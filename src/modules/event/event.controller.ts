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


const updateEvent = async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const id = parseId(req.params.id);
  const body = req.body ?? {};
  const updates: Record<string, string | number> = {};
  const errors: ErrorDetail[] = [];

  if (body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim())
      errors.push({
        field: "title",
        message: "Title must be a non-empty string",
      });
    else updates.title = body.title.trim();
  }
  if (body.description !== undefined) {
    if (typeof body.description !== "string" || !body.description.trim())
      errors.push({
        field: "description",
        message: "Description must be a non-empty string",
      });
    else updates.description = body.description.trim();
  }
  if (body.category !== undefined) {
    if (typeof body.category !== "string" || !body.category.trim())
      errors.push({
        field: "category",
        message: "Category must be a non-empty string",
      });
    else updates.category = body.category.trim();
  }
  if (body.date !== undefined) {
    if (typeof body.date !== "string" || Number.isNaN(Date.parse(body.date)))
      errors.push({ field: "date", message: "Valid ISO date is required" });
    else updates.date = body.date;
  }
  if (body.location !== undefined) {
    if (typeof body.location !== "string" || !body.location.trim())
      errors.push({
        field: "location",
        message: "Location must be a non-empty string",
      });
    else updates.location = body.location.trim();
  }
  if (body.total_seats !== undefined) {
    if (
      typeof body.total_seats !== "number" ||
      !Number.isInteger(body.total_seats) ||
      body.total_seats <= 0
    )
      errors.push({
        field: "total_seats",
        message: "total_seats must be a positive integer",
      });
    else updates.total_seats = body.total_seats;
  }
  if (body.price !== undefined) {
    if (
      typeof body.price !== "number" ||
      Number.isNaN(body.price) ||
      body.price < 0
    )
      errors.push({ field: "price", message: "price must be 0 or greater" });
    else updates.price = body.price;
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }
  if (Object.keys(updates).length === 0) {
    throw new AppError(400, "At least one updatable field is required");
  }

  const event = await eventService.updateEventIntoDB(id, req.user.id, updates);

  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: event,
  });
};


const deleteEvent = async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const id = parseId(req.params.id);
  await eventService.deleteEventFromDB(id, req.user.id);

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
};



export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
