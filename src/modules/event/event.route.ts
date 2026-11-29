import { Router } from "express";
import { eventController } from './event.controller';
import { auth } from "../../middleware/auth.middleware";

const router = Router();
// POST / api / v1 / events;
router.post("/", auth("organizer"), eventController.createEvent);
// GET /api/v1/events (or GET /api/v1/events?search=TypeScript)
router.get("/", eventController.getAllEvents);
// GET /api/v1/events/:id
router.get("/:id", eventController.getSingleEvent);

router.patch("/:id", auth(), eventController.updateEvent);
router.delete("/:id", auth(), eventController.deleteEvent);


export const eventRoute=  router;
