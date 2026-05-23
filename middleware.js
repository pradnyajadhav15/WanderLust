// middleware.js

"use strict";

const Listing      = require("./models/listing.js");
const Review       = require("./models/review.js");
const Booking      = require("./models/booking.js");
const User         = require("./models/user.js"); 
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema, bookingSchema } = require("./schema.js");

// ─────────────────────────────────────────────
//  Auth
// ─────────────────────────────────────────────

const isLoggedIn = (req, res, next) => {
  if (req.isAuthenticated()) return next();

  req.session.redirectUrl = req.originalUrl;
  req.flash("error", "You must be logged in to do that.");
  res.redirect("/login");
};

const saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

// ─────────────────────────────────────────────
//  Authorisation
// ─────────────────────────────────────────────

const isOwner = async (req, res, next) => {
  const { id } = req.params;

  const listing = await Listing.findById(id).lean();
  if (!listing) {
    req.flash("error", "Listing not found.");
    return res.redirect("/listings");
  }

  if (!listing.owner._id.equals(res.locals.currUser._id)) {
    req.flash("error", "You do not have permission to do that.");
    return res.redirect(`/listings/${id}`);
  }

  next();
};

const isReviewAuthor = async (req, res, next) => {
  const { id, reviewId } = req.params;

  const review = await Review.findById(reviewId).lean();
  if (!review) {
    req.flash("error", "Review not found.");
    return res.redirect(`/listings/${id}`);
  }

  if (!review.author.equals(res.locals.currUser._id)) {
    req.flash("error", "You do not have permission to edit this review.");
    return res.redirect(`/listings/${id}`);
  }

  next();
};

const isBookingAuthor = async (req, res, next) => {
  const { id } = req.params;

  const booking = await Booking.findById(id).lean();
  if (!booking) {
    req.flash("error", "Booking not found.");
    return res.redirect("/bookings");
  }

  if (!booking.user.equals(res.locals.currUser._id)) {
    req.flash("error", "You are not authorised to do that.");
    return res.redirect("/bookings");
  }

  next();
};

// ─────────────────────────────────────────────
//  Validation helpers
// ─────────────────────────────────────────────

const buildJoiMessage = (error) =>
  error.details.map((d) => d.message).join(". ");

// ─────────────────────────────────────────────
//  Request validators
// ─────────────────────────────────────────────

const validateListing = (req, res, next) => {
  // Trim all string fields before Joi validates
  // Fixes whitespace errors from AI generation, copy-paste, or browser autofill
  if (req.body.listing) {
    Object.keys(req.body.listing).forEach((key) => {
      if (typeof req.body.listing[key] === "string") {
        req.body.listing[key] = req.body.listing[key].trim();
      }
    });
  }

  const { error } = listingSchema.validate(
    { listing: { ...req.body.listing } },
    { abortEarly: false }
  );

  if (error) throw new ExpressError(400, buildJoiMessage(error));
  next();
};

const validateReview = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body, { abortEarly: false });

  if (error) throw new ExpressError(400, buildJoiMessage(error));
  next();
};

const validateBooking = (req, res, next) => {
  const { error } = bookingSchema.validate(req.body, { abortEarly: false });

  if (error) throw new ExpressError(400, buildJoiMessage(error));
  next();
};



// Add to middleware.js

const AI_DAILY_LIMIT = 3; // free users get 3 AI requests per day

const checkAILimit = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: "Please log in to use AI features." });
  }

  const user = await User.findById(req.user._id);

  // Premium users have unlimited access
  if (user.isPremium && user.premiumExpiresAt > new Date()) {
    return next();
  }

  // Reset count if it's a new day
  const today     = new Date().toDateString();
  const lastUsage = user.aiUsageDate ? new Date(user.aiUsageDate).toDateString() : null;

  if (lastUsage !== today) {
    user.aiUsageCount = 0;
    user.aiUsageDate  = new Date();
  }

  if (user.aiUsageCount >= AI_DAILY_LIMIT) {
    return res.status(429).json({
      error:    `You've used all ${AI_DAILY_LIMIT} free AI requests for today.`,
      upgrade:  true,
      upgradeUrl: "/payment/premium",
    });
  }

  // Increment usage
  user.aiUsageCount += 1;
  user.aiUsageDate   = new Date();
  await user.save();

  next();
};





// ─────────────────────────────────────────────
//  Exports
// ─────────────────────────────────────────────

module.exports = {
  isLoggedIn,
  saveRedirectUrl,
  isOwner,
  isReviewAuthor,
  isBookingAuthor,
  validateListing,
    checkAILimit, 
  validateReview,
  validateBooking,
};