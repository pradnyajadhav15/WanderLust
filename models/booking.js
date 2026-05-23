// models/booking.js

const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    // ── References ─────────────────────────────────────────
    user: {
      type     : mongoose.Schema.Types.ObjectId,
      ref      : "User",
      required : true,
    },

    listing: {
      type     : mongoose.Schema.Types.ObjectId,
      ref      : "Listing",
      required : true,
    },

    // ── Dates ───────────────────────────────────────────────
    checkIn: {
      type     : Date,
      required : true,
      validate : {
        validator : (value) => value >= new Date().setHours(0, 0, 0, 0),
        message   : "Check-in date cannot be in the past.",
      },
    },

    checkOut: {
      type     : Date,
      required : true,
      validate : {
        validator : function (value) {
          return this.checkIn && value > this.checkIn;
        },
        message : "Check-out date must be after check-in date.",
      },
    },

    // ── Guests ──────────────────────────────────────────────
    guests: {
      type     : Number,
      required : true,
      min      : [1,  "At least 1 guest is required."],
      max      : [20, "A booking cannot exceed 20 guests."],
      validate : {
        validator : Number.isInteger,
        message   : "Guests must be a whole number.",
      },
    },

    // ── Status ──────────────────────────────────────────────
    status: {
      type    : String,
      enum    : {
        values  : ["pending", "confirmed", "cancelled"],
        message : '"{VALUE}" is not a valid booking status.',
      },
      default : "confirmed",
    },

    // ── Pricing ─────────────────────────────────────────────
    totalPrice: {
      type : Number,
      min  : [0, "Total price cannot be negative."],
    },

    // ── Payment ─────────────────────────────────────────────
    payment: {
      gateway   : { type: String, enum: ["razorpay", "stripe", "none"], default: "none" },
      paymentId : { type: String, default: null },
      orderId   : { type: String, default: null },
      amount    : { type: Number, default: 0 },
      status    : { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    },
  },
  {
    timestamps : true, // adds createdAt and updatedAt automatically
  }
);

// ── Virtual ──────────────────────────────────────────────────────────────────
// Computes nights between check-in and check-out — never stored in DB
bookingSchema.virtual("nights").get(function () {
  if (!this.checkIn || !this.checkOut) return 0;
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((this.checkOut - this.checkIn) / msPerDay);
});

// ── Index ─────────────────────────────────────────────────────────────────────
// Speeds up: "find all bookings for this user sorted by check-in"
bookingSchema.index({ user: 1, checkIn: -1 });

// ── Export ────────────────────────────────────────────────────────────────────
module.exports = mongoose.model("Booking", bookingSchema);