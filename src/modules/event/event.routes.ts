import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { roleMiddleware } from "../../middleware/role.middleware";
import { eventController } from "./event.controller";

const eventRouter = Router();




eventRouter.get("/", eventController.getAllEvents);
eventRouter.post("/", authMiddleware, roleMiddleware("organizer"), eventController.createEvent);
eventRouter.get("/:id", eventController.getEventById);
eventRouter.patch("/:id", authMiddleware, roleMiddleware("organizer"), eventController.updateEvent);
eventRouter.delete("/:id", authMiddleware, roleMiddleware("organizer"), eventController.deleteEvent);

export default eventRouter;