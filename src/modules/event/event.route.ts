import { Router } from "express";
import { eventController } from "./event.controller";
import { auth } from "../../middleware/auth.middleware";

const router = Router();
// POST / api / v1 / events;
router.post("/", auth("organizer"), eventController.createEvent);
// GET /api/v1/events (or GET /api/v1/events?search=TypeScript)
router.get("/", eventController.getAllEvents);
// GET /api/v1/events/:id
router.get("/:id", eventController.getSingleEvent);

export const eventRoute=  router;
