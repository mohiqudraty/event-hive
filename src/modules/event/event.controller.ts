import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { parseId } from "../../utils/parseId";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const event = await eventService.createEventIntoDB({
    ...req.body,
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

const getSingleEvent = async (req: Request, res: Response) => {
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
  const event = await eventService.updateEventIntoDB(id, req.user.id, req.body);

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
