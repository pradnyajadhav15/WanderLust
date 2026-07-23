// routes/reviewRouter.js
const express = require("express");
const router = express.Router({ mergeParams: true });
// mergeParams: true inherits :id from the parent route (/listings/:id/reviews)
// Without this, req.params.id would be undefined inside review handlers.

const reviewController = require("../controllers/reviewController");
const wrapAsync = require("../utils/wrapAsync");
const { isLoggedIn, isReviewAuthor, validateReview } = require("../middlewares");

// ─── Review Routes ────────────────────────────────────────────────────────────
//
//  POST   /listings/:id/reviews            → post a new review
//  DELETE /listings/:id/reviews/:reviewId  → delete a review
//
//  Both routes require authentication (isLoggedIn).
//  DELETE additionally checks ownership (isReviewAuthor).
// ─────────────────────────────────────────────────────────────────────────────

router.post(
  "/",
  isLoggedIn,
  validateReview,
  wrapAsync(reviewController.reviewPost)
);

router.delete(
  "/:reviewId",
  isLoggedIn,
  isReviewAuthor,
  wrapAsync(reviewController.reviewDelete)
);

module.exports = router;
