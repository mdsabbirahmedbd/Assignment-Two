import type { RequestHandler } from "express";
import { AppError } from "../../utils/AppError";
import { eventService } from "./event.service";

const createEvent: RequestHandler = async (req, res) => {
  const { title, description, category, date, location, total_seats, price } = req.body ?? {};

  const event = await eventService.createEvent(req.user!.id, {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  });

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: event,
  });
};

const getAllEvents: RequestHandler = async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;

  const events = await eventService.getAllEvents(search);

  res.status(200).json({
    success: true,
    message: "Events retrieved successfully",
    data: events,
  });
};

const getEventById: RequestHandler = async (req, res) => {
  const event = await eventService.getEventById(req.params.id as string);

  res.status(200).json({
    success: true,
    message: "Event retrieved successfully",
    data: event,
  });
};

const updateEvent: RequestHandler = async (req, res) => {
  const event = await eventService.updateEvent(
    req.params.id as string,
    req.user!.id,
    req.body ?? {}
  );

  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: event,
  });
};

const deleteEvent: RequestHandler = async (req, res) => {
  await eventService.deleteEvent(req.params.id as string, req.user!.id);

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};