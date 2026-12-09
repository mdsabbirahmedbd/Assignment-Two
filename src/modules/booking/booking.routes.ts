import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const bookingRouter = Router();

bookingRouter.use(authMiddleware);

bookingRouter.post("/", bookingController.bookTickets);
bookingRouter.get("/", bookingController.getMyBookings);
bookingRouter.patch("/:id/cancel", bookingController.cancelBooking);

export default bookingRouter;