
import cors from "cors";
import express, { type Request, type Response } from 'express';
import { errorHandler } from "./middleware/error.middleware";
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "Welcome To EventHive" });
});

// auth Routes------------
app.use("/api/v1/auth", authRoute);
// event routes-----------
app.use("/api/v1/events", eventRoute);
// booking routes---------
app.use("/api/v1/bookings", bookingRoute);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Route not found" });
});
app.use(errorHandler);
export default app;
