// utils/ExpressError.js
// ─── Custom HTTP Error Class ──────────────────────────────────────────────────
// Extends the native Error so you can throw errors with an HTTP status code
// attached. The global error handler in app.js reads err.status and err.message
// to send the correct response.
//
// Usage:
//   throw new ExpressError(404, "Listing not found.");
//   return next(new ExpressError(403, "You are not authorized."));

class ExpressError extends Error {
  constructor(status, message) {
    super(message); // pass message to native Error so err.stack is meaningful

    this.status  = status;
    this.message = message;

    // Maintains a proper stack trace in V8 (Node.js / Chrome)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ExpressError);
    }
  }
}

module.exports = ExpressError;