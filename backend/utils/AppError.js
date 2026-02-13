// A structured error with a status code, error code, and message.
// Throw this anywhere and the global error handler will catch it.
export class AppError extends Error {
  constructor(statusCode, code, message) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}
