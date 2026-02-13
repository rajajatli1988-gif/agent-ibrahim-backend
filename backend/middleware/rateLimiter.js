import rateLimit from "express-rate-limit";
import { AppError } from "../utils/AppError.js";

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(
      new AppError(
        429,
        "RATE_LIMITED",
        "Too many requests. Please try again later."
      )
    );
  },
});
