import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";


export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors && { errors: err.errors }),
    });
  }


  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON body",
    });
  }

  if (err?.code === "23505") {
    return res.status(409).json({ success: false, message: "Resource already exists" });
  }
const badInputCodes = ["22P02", "22003", "22007", "22008", "23502", "23514"];
if (badInputCodes.includes(err?.code)) {
  return res.status(400).json({ success: false, message: "Validation Error" });
}

  console.error(err);
  return res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};