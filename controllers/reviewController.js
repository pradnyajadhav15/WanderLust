// controllers/reviewController.js
const Review = require("../models/review");
const Listing = require("../models/listing");

// ─── Create ───────────────────────────────────────────────────────────────────

module.exports.reviewPost = async (req, res) => {
  const listing = await Listing.findById(req.params.id);

  // Guard: listing must exist before attaching a review
  if (!listing) {
    req.flash("error", "Listing not found.");
    return res.redirect("/listings");
  }

  // Guard: review body must be present
  const reviewData = req.body.review;
  if (!reviewData || !reviewData.comment || !reviewData.rating) {
    req.flash("error", "Review comment and rating are required.");
    return res.redirect(`/listings/${req.params.id}`);
  }

  const newReview = new Review(reviewData); // new keyword was missing in original
  newReview.author = req.user._id;

  listing.reviews.push(newReview);

  // Save both documents — order matters: review first, then listing
  await newReview.save();
  await listing.save();

  req.flash("success", "Review posted!");
  res.redirect(`/listings/${listing._id}`);
};

// ─── Delete ───────────────────────────────────────────────────────────────────

module.exports.reviewDelete = async (req, res) => {
  const { id, reviewId } = req.params;

  // Guard: only the review author should be able to delete (check in middleware,
  // but we also verify the review exists before acting)
  const review = await Review.findById(reviewId);

  if (!review) {
    req.flash("error", "Review not found.");
    return res.redirect(`/listings/${id}`);
  }

  // Authorization: ensure the logged-in user owns this review
  if (!review.author.equals(req.user._id)) {
    req.flash("error", "You are not authorized to delete this review.");
    return res.redirect(`/listings/${id}`);
  }

  // $pull removes the review reference from the listing's reviews array
  await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  await Review.findByIdAndDelete(reviewId);

  req.flash("success", "Review deleted.");
  res.redirect(`/listings/${id}`);
};