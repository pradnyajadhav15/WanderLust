// schema.js

"use strict";

const Joi = require("joi");

// ─────────────────────────────────────────────
//  Reusable primitives
// ─────────────────────────────────────────────

/** Non-empty string that Joi won't silently coerce from other types. */
const strictStr = () => Joi.string().strict().trim();

/** String that must contain at least N alphabet characters anywhere within it. */
const alphaMin = (n) =>
  strictStr().pattern(new RegExp(`(?:.*[a-zA-Z]){${n},}`));

// ─────────────────────────────────────────────
//  Listing schema
// ─────────────────────────────────────────────

const listingSchema = Joi.object({
  listing: Joi.object({

    title: strictStr()
      .pattern(/^(?=(?:.*[a-zA-Z]){3,})[a-zA-Z0-9 !@#$%^&*()_+={}\[\]:;"'<>,.?/\\-]+$/)
      .required()
      .messages({
        "string.base":         "Title must be a string.",
        "string.empty":        "Title is required.",
        "string.pattern.base": "Title must contain at least 3 letters.",
      }),

    description: alphaMin(1)
      .min(20)
      .required()
      .messages({
        "string.base":         "Description must be a string.",
        "string.empty":        "Description is required.",
        "string.min":          "Description must be at least 20 characters.",
        "string.pattern.base": "Description must include at least one letter.",
      }),

    location: strictStr()
      .required()
      .messages({
        "string.base":  "Location must be a string.",
        "string.empty": "Location is required.",
      }),

    country: strictStr()
      .pattern(/^[A-Za-z\s]+$/)
      .required()
      .messages({
        "string.base":         "Country must be a string.",
        "string.empty":        "Country is required.",
        "string.pattern.base": "Country must contain only letters.",
      }),

    price: Joi.number()
      .positive()
      .required()
      .messages({
        "number.base":     "Price must be a number.",
        "number.positive": "Price must be greater than zero.",
      }),

    image: Joi.object({
      url:      Joi.string().uri().optional(),
      filename: Joi.string().optional(),
    }).optional(),

  }).required(),
});

// ─────────────────────────────────────────────
//  Review schema
// ─────────────────────────────────────────────

const reviewSchema = Joi.object({
  review: Joi.object({

    rating: Joi.number()
      .integer()
      .min(1)
      .max(5)
      .required()
      .messages({
        "number.base":    "Rating must be a number.",
        "number.min":     "Rating must be at least 1.",
        "number.max":     "Rating cannot exceed 5.",
        "number.integer": "Rating must be a whole number.",
      }),

    comment: alphaMin(2)
      .required()
      .messages({
        "string.base":         "Comment must be a string.",
        "string.empty":        "Comment is required.",
        "string.pattern.base": "Comment must contain at least 2 letters.",
      }),

  }).required(),
});

// ─────────────────────────────────────────────
//  Booking schema
// ─────────────────────────────────────────────

/** Midnight of the current day in local time — used for check-in boundary. */
const todayMidnight = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const bookingSchema = Joi.object({
  booking: Joi.object({

    listingId: Joi.string()
      .required()
      .messages({
        "string.base":  "Listing ID must be a string.",
        "string.empty": "Listing ID is required.",
      }),

    checkIn: Joi.date()
      .iso()
      .min(todayMidnight())           // built-in Joi boundary — no custom fn needed
      .required()
      .messages({
        "date.base": "Check-in must be a valid date.",
        "date.min":  "Check-in date must be today or in the future.",
        "date.iso":  "Check-in must be in ISO format.",
      }),

    checkOut: Joi.date()
      .iso()
      .when("checkIn", {
        is:        Joi.date().valid(),
        then:      Joi.date().min(Joi.ref("checkIn")),  // checkOut >= checkIn
      })
      .required()
      .messages({
        "date.base": "Check-out must be a valid date.",
        "date.min":  "Check-out must be on or after check-in.",
        "date.iso":  "Check-out must be in ISO format.",
      }),

    guests: Joi.number()
      .integer()
      .min(1)
      .max(10)
      .required()
      .messages({
        "number.base":    "Guest count must be a number.",
        "number.integer": "Guest count must be a whole number.",
        "number.min":     "At least 1 guest is required.",
        "number.max":     "Guest limit is 10.",
      }),

  })
  // Cross-field: 30-day cap — can't be expressed with .when(), needs .custom()
  .custom((value, helpers) => {
    const { checkIn, checkOut } = value;
    if (!checkIn || !checkOut) return value;   // individual field errors already raised

    const nights = (new Date(checkOut) - new Date(checkIn)) / 864e5;
    if (nights > 30) {
      return helpers.error("any.invalid", {
        message: "Stay cannot exceed 30 nights.",
      });
    }

    return value;
  })
  .messages({
    "any.invalid": "Stay cannot exceed 30 nights.",
  }),
});

// ─────────────────────────────────────────────
//  Exports
// ─────────────────────────────────────────────

module.exports = { listingSchema, reviewSchema, bookingSchema };