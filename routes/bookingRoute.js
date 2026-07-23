// routes/bookingRouter.js
const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");
const { isLoggedIn, validateBooking, isBookingAuthor } = require("../middlewares");

// ─── Booking Routes ───────────────────────────────────────────────────────────
//
//  POST   /bookings          → create a new booking
//  GET    /bookings          → show all bookings for the logged-in user
//  DELETE /bookings/:id      → cancel a booking
//
// All routes require authentication (isLoggedIn).
// ─────────────────────────────────────────────────────────────────────────────

router.post(
  "/",
  isLoggedIn,        // must be logged in
  validateBooking,   // joi/express-validator schema check on req.body
  bookingController.createBooking
);

router.get(
  "/",
  isLoggedIn,
  bookingController.showBookings
);

router.delete(
  "/:id",
  isLoggedIn,
  isBookingAuthor,   // ensures only the booking owner can cancel
  bookingController.deleteBooking
);

module.exports = router;
