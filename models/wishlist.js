// models/wishlist.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

// ─── Schema ───────────────────────────────────────────────────────────────────

const wishlistSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "A wishlist entry must belong to a user."],
    },

    listing: {
      type: Schema.Types.ObjectId,
      ref: "Listing",
      required: [true, "A wishlist entry must reference a listing."],
    },
  },
  {
    timestamps: true, // createdAt tells you when the user wishlisted this listing
  }
);

// ─── Index ────────────────────────────────────────────────────────────────────

// Ensures a user can only wishlist the same listing once.
// Also speeds up the most common query: "find all wishlist entries for this user".
wishlistSchema.index({ user: 1, listing: 1 }, { unique: true });

// ─── Export ───────────────────────────────────────────────────────────────────

module.exports = mongoose.model("Wishlist", wishlistSchema);