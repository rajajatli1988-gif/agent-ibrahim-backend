// Global error handler — must have 4 parameters so Express recognizes it.
// Catches any error and returns a consistent JSON response.
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const code = err.code || "INTERNAL_ERROR";

  const isProduction500 = statusCode === 500 && process.env.NODE_ENV === "production";
  const message = isProduction500
    ? "An unexpected error occurred."
    : err.message || "Something went wrong";

  res.status(statusCode).json({
    success: false,
    data: null,
    errors: [{ code, message }],
  });
}
