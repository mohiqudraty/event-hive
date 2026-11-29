import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";


export interface CreateEventInput {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
  organizer_id: number;
}

 const createEventIntoDB = async (input: CreateEventInput) => {
  const result = await pool.query(
    `INSERT INTO events
      (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      input.title,
      input.description,
      input.category,
      input.date,
      input.location,
      input.total_seats,
      input.price,
      input.organizer_id,
    ],
  );

  return result.rows[0];
};

 const getAllEventsFromDB = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`],
    );
    return result.rows;
  }

  const result = await pool.query(
    "SELECT * FROM events ORDER BY created_at DESC",
  );
  return result.rows;
};

 const getEventByIdFromDB = async (id: number) => {
  // 1. Fetch event
  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [
    id,
  ]);
  const event = eventResult.rows[0];

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  // 2. Fetch organizer (easy 2-query approach allowed by spec)
  const userResult = await pool.query(
    "SELECT id, name, email FROM users WHERE id = $1",
    [event.organizer_id],
  );

  return {
    ...event,
    organizer: userResult.rows[0],
  };
};


export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getEventByIdFromDB,
};