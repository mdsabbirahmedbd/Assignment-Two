import type { RequestHandler } from "express";
import { AppError } from "../../utils/AppError";
import { bookingService } from "./booking.service";

const bookTickets: RequestHandler = async (req, res) => {
  const { event_id, tickets_booked } = req.body ?? {};

  const errors: { field: string; message: string }[] = [];
  if (!Number.isInteger(event_id) || event_id < 1 || event_id > 2000000000) {
    errors.push({ field: "event_id", message: "Must be a valid event id" });
  }
  if (!Number.isInteger(tickets_booked) || tickets_booked < 1 || tickets_booked > 2000000000) {
    errors.push({ field: "tickets_booked", message: "Must be at least 1" });
  }
  if (errors.length > 0) {
    throw new AppError("Validation Error", 400, errors);
  }

  const booking = await bookingService.bookTickets(req.user!.id, event_id, tickets_booked);

  res.status(201).json({
    success: true,
    message: "Tickets booked successfully",
    data: booking,
  });
};

const getMyBookings: RequestHandler = async (req, res) => {
  const bookings = await bookingService.getMyBookings(req.user!.id);

  res.status(200).json({
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

const cancelBooking: RequestHandler = async (req, res) => {
  const booking = await bookingService.cancelBooking(req.user!.id, req.params.id as string);

  res.status(200).json({
    success: true,
    message: "Booking cancelled successfully",
    data: booking,
  });
};

export const bookingController = { bookTickets, getMyBookings, cancelBooking };