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





const UPDATABLE_FIELDS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
] as const;
const updateEventIntoDB = async (
  id: number,
  userId: number,
  updates: Record<string, string | number>,
) => {
  // 1. Check event exists -> 404
  const existing = await pool.query("SELECT * FROM events WHERE id = $1", [id]);
  const event = existing.rows[0];
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  // 2. Check ownership -> 403
  if (event.organizer_id !== userId) {
    throw new AppError(403, "Forbidden: you can only update your own events");
  }

  // 3. Build parameterized SET clause dynamically
  const setClauses: string[] = [];
  const values: (string | number)[] = [];

  for (const field of UPDATABLE_FIELDS) {
    const val = updates[field];
    if (val !== undefined) {
      values.push(val);
      setClauses.push(`${field} = $${values.length}`);
    }
  }

  // 4. Seat adjustment business rule
  if (typeof updates.total_seats === "number") {
    const soldRes = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id],
    );
    const sold = Number(soldRes.rows[0]?.sold ?? 0);
    const newAvailable = updates.total_seats - sold;

    if (newAvailable < 0) {
      throw new AppError(
        400,
        "total_seats cannot be lower than tickets already sold",
      );
    }

    values.push(newAvailable);
    setClauses.push(`available_seats = $${values.length}`);
  }

  values.push(id);
  const result = await pool.query(
    `UPDATE events
     SET ${setClauses.join(", ")}, updated_at = NOW()
     WHERE id = $${values.length}
     RETURNING *`,
    values,
  );

  return result.rows[0];
};



const deleteEventFromDB = async (id: number, userId: number) => {
  // 1. Check event exists -> 404
  const existing = await pool.query(
    "SELECT organizer_id FROM events WHERE id = $1",
    [id],
  );
  const event = existing.rows[0];
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  // 2. Check ownership -> 403
  if (event.organizer_id !== userId) {
    throw new AppError(403, "Forbidden: you can only delete your own events");
  }

  // 3. Block deletion if confirmed bookings exist -> 400
  const bookedRes = await pool.query(
    `SELECT COUNT(*) AS count
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [id],
  );
  if (Number(bookedRes.rows[0]?.count ?? 0) > 0) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  // 4. Delete event (cancelled bookings cascade-delete automatically)
  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};




export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getEventByIdFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};