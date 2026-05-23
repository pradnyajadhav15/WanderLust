// utils/wrapAsync.js
// ─── Async Route Handler Wrapper ──────────────────────────────────────────────
// Express does not catch errors thrown inside async route handlers by default.
// Wrapping a handler in wrapAsync ensures any rejected promise or thrown error
// is forwarded to Express's next() so the global error handler in app.js
// receives it cleanly.
//
// Usage:
//   router.get("/listings", wrapAsync(listingController.allListings));
//
// Without wrapAsync, an unhandled async error silently hangs the request.

const wrapAsync = (fn) => (req, res, next) => {
  fn(req, res, next).catch(next); // next is passed directly — no wrapper needed
};

module.exports = wrapAsync;