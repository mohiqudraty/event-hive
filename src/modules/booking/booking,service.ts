import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";

const createBookingIntoDB = async (
  attendeeId: number,
  eventId: number,
  ticketsBooked: number,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find event (lock row during transaction) -> 404
    const eventRes = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [eventId],
    );
    const event = eventRes.rows[0];
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    // 2. Organizer cannot book their own event -> 403
    if (event.organizer_id === attendeeId) {
      throw new AppError(
        403,
        "Organizers cannot book tickets for their own events",
      );
    }

    // 3. Event date already passed -> 400
    if (new Date(event.date) <= new Date()) {
      throw new AppError(
        400,
        "Cannot book tickets for an event that has already passed",
      );
    }

    // 4. Seat check -> 400
    if (event.available_seats < ticketsBooked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    // 5. Calculate total price & update seats + insert booking
    const totalPrice = (Number(event.price) * ticketsBooked).toFixed(2);

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1, updated_at = NOW()
       WHERE id = $2`,
      [ticketsBooked, eventId],
    );

    const bookingRes = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [eventId, attendeeId, ticketsBooked, totalPrice],
    );

    await client.query("COMMIT");
    return bookingRes.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

const getUserBookingsFromDB = async (userId: number) => {
  const result = await pool.query(
    `SELECT
       b.id,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at,
       e.id AS event_id,
       e.title AS event_title,
       e.date AS event_date,
       e.location AS event_location
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [userId],
  );

  // Shape into the exact response structure required by the spec
  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBookingIntoDB = async (bookingId: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find booking -> 404
    const bookingRes = await client.query(
      "SELECT * FROM bookings WHERE id = $1 FOR UPDATE",
      [bookingId],
    );
    const booking = bookingRes.rows[0];
    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    // 2. Check ownership -> 403
    if (booking.attendee_id !== userId) {
      throw new AppError(
        403,
        "Forbidden: you can only cancel your own bookings",
      );
    }

    // 3. Already cancelled -> 409
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    // 4. Event already passed -> 400
    const eventRes = await client.query(
      "SELECT date FROM events WHERE id = $1 FOR UPDATE",
      [booking.event_id],
    );
    const event = eventRes.rows[0];
    if (!event || new Date(event.date) <= new Date()) {
      throw new AppError(
        400,
        "Cannot cancel booking after the event has started",
      );
    }

    // 5. Mark cancelled & restore seats (refresh updated_at on both)
    const updatedRes = await client.query(
      `UPDATE bookings
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId],
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1, updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    await client.query("COMMIT");
    return updatedRes.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBookingIntoDB,
  getUserBookingsFromDB,
  cancelBookingIntoDB,
};
