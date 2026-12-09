import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";

type CreateEventInput = {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
};

const createEvent = async (organizerId: number, payload: CreateEventInput) => {
  const { title, description, category, date, location, total_seats, price } = payload;

  const result = await pool.query(
    `INSERT INTO events
       (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [title, description, category, date, location, total_seats, price, organizerId]
  );

  return result.rows[0];
};

const getAllEvents = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`]
    );
    return result.rows;
  }

  const result = await pool.query("SELECT * FROM events ORDER BY created_at DESC");
  return result.rows;
};


const getEventById = async(id : string) => {
  const result = await pool.query(
    `SELECT e.*, u.name AS organizer_name, u.email AS organizer_email
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [id]
  );

  const row = result.rows[0]
  if(!row) throw new AppError("Event not fount",404)

 const { organizer_name, organizer_email, ...event } = row;
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.organizer_id,
      name: row.organizer_name,
      email: row.organizer_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
  };


const findOwnEvent = async (id :string,userId : number) =>{
 const result  = await pool.query(`SELECT * FROM events WHERE id =$1`,[id])
 const event = result.rows[0]

   if (!event) throw new AppError("Event not found", 404);
  if (event.organizer_id !== userId) {
    throw new AppError("Forbidden: you are not the owner of this event", 403);
  }
  return event;
}
const updateEvent = async (id: string, userId: number, body: Record<string, any>) => {
  await findOwnEvent(id, userId);

  
  const allowedFields = [
    "title", "description", "category", "date", "location", "total_seats", "price",
  ];

  const sets: string[] = [];
  const values: any[] = [];

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      values.push(body[field]);
      sets.push(`${field} = $${values.length}`);
    }
  }

  if (sets.length === 0) {
    throw new AppError("At least one field is required to update", 400);
  }


  if (body.total_seats !== undefined) {
    if (!Number.isInteger(body.total_seats) || body.total_seats < 1) {
      throw new AppError("total_seats must be a whole number greater than 0", 400);
    }

    const soldResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id]
    );
    const available = body.total_seats - Number(soldResult.rows[0].sold);

    if (available < 0) {
      throw new AppError("total_seats cannot be lower than the tickets already sold", 400);
    }

    values.push(available);
    sets.push(`available_seats = $${values.length}`);
  }

  values.push(id);
  const result = await pool.query(
    `UPDATE events
     SET ${sets.join(", ")}, updated_at = NOW()
     WHERE id = $${values.length}
     RETURNING *`,
    values
  );

  return result.rows[0];
};
const deleteEvent = async (id: string, userId: number) => {
  await findOwnEvent(id, userId);

  const confirmed = await pool.query(
    "SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1",
    [id]
  );
  if (confirmed.rows.length > 0) {
    throw new AppError("Cannot delete an event that has confirmed bookings", 400);
  }

  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};
export const eventService = { createEvent, getAllEvents,deleteEvent,updateEvent,getEventById};