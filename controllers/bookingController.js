// controllers/bookingController.js
const Booking = require("../models/booking");

// ─── Helper ───────────────────────────────────────────────────────────────────

/**
 * Returns midnight of the day before the given date.
 * Used to enforce the 24-hour cancellation window.
 */
const getCancellationDeadline = (checkIn) => {
  const deadline = new Date(checkIn);
  deadline.setDate(deadline.getDate() - 1);
  deadline.setHours(23, 59, 59, 999); // end of the previous day
  return deadline;
};

// ─── Create ───────────────────────────────────────────────────────────────────

module.exports.createBooking = async (req, res) => {
  const { listingId, checkIn, checkOut, guests } = req.body.booking;

  // Guard: basic field presence
  if (!listingId || !checkIn || !checkOut || !guests) {
    req.flash("error", "All booking fields are required.");
    return res.redirect("back");
  }

  // Guard: logical date range
  if (new Date(checkOut) <= new Date(checkIn)) {
    req.flash("error", "Check-out must be after check-in.");
    return res.redirect("back");
  }

  const newBooking = new Booking({
    user: req.user._id,
    listing: listingId,
    checkIn,
    checkOut,
    guests,
  });

  await newBooking.save();

  req.flash("success", "Your booking was successful!");
  res.redirect(`/listings/${listingId}`);
};

// ─── Read ─────────────────────────────────────────────────────────────────────

module.exports.showBookings = async (req, res) => {
  // Populate listing details so the view can display name, image, etc.
  const bookings = await Booking.find({ user: req.user._id })
    .populate("listing")
    .sort({ checkIn: 1 }); // show upcoming bookings first

  res.render("booking/bookings", { bookings, page: "allListingPage" });
};

// ─── Delete ───────────────────────────────────────────────────────────────────

module.exports.deleteBooking = async (req, res) => {
  const { id } = req.params;

  const existingBooking = await Booking.findById(id);

  // Guard: booking must exist
  if (!existingBooking) {
    req.flash("error", "Booking not found.");
    return res.redirect("/bookings");
  }

  // Guard: only the owner can cancel
  if (!existingBooking.user.equals(req.user._id)) {
    req.flash("error", "You are not authorized to cancel this booking.");
    return res.redirect("/bookings");
  }

  // Guard: enforce 24-hour cancellation window
  const deadline = getCancellationDeadline(existingBooking.checkIn);
  if (new Date() > deadline) {
    req.flash("error", "Cancellations must be made at least 1 day before check-in.");
    return res.redirect("/bookings");
  }

  await Booking.findByIdAndDelete(id);

  req.flash("success", "Booking cancelled successfully.");
  res.redirect("/bookings");
};