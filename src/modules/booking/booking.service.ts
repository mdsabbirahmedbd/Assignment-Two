import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";

const bookTickets = async (userId: number, eventId: number, ticketsBooked: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [eventId]
    );
    const event = eventResult.rows[0];
    if (!event) throw new AppError("Event not found", 404);


    if (event.organizer_id === userId) {
      throw new AppError("Organizers cannot book tickets for their own events", 403);
    }


    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError("This event has already passed", 400);
    }

    if (event.available_seats < ticketsBooked) {
      throw new AppError("Insufficient available seats for this event", 400);
    }

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1, updated_at = NOW()
       WHERE id = $2`,
      [ticketsBooked, eventId]
    );

    const bookingResult = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
       VALUES ($1, $2, $3::int, $4::numeric * $3::int)
       RETURNING *`,
      [eventId, userId, ticketsBooked, event.price]
    );

    await client.query("COMMIT");
    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getMyBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title, e.date, e.location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [userId]
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.title,
      date: row.date,
      location: row.location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBooking = async (userId: number, bookingId: string) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

 
    const bookingResult = await client.query(
      "SELECT * FROM bookings WHERE id = $1 FOR UPDATE",
      [bookingId]
    );
    const booking = bookingResult.rows[0];
    if (!booking) throw new AppError("Booking not found", 404);

   
    if (booking.attendee_id !== userId) {
      throw new AppError("Forbidden: this booking belongs to another user", 403);
    }

  
    if (booking.status === "cancelled") {
      throw new AppError("Booking is already cancelled", 409);
    }


    const eventResult = await client.query(
      "SELECT date FROM events WHERE id = $1 FOR UPDATE",
      [booking.event_id]
    );
    if (new Date(eventResult.rows[0].date).getTime() <= Date.now()) {
      throw new AppError("Cannot cancel a booking after the event has started", 400);
    }

    const updated = await client.query(
      `UPDATE bookings SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1 RETURNING *`,
      [bookingId]
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1, updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");
    return updated.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = { bookTickets, getMyBookings, cancelBooking };