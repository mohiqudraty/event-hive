
import cors from "cors";
import express, { type Request, type Response } from 'express';

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "Welcome To EventHive" });
});

// auth Routes------------
// app.use("/api/v1/auth", authRoutes);
// event routes-----------
// app.use("/api/v1/events", eventRoutes);
// booking routes---------
// app.use("/api/v1/bookings", bookingRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

export default app;
